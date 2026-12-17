import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
  }
}

interface SoulItem {
  title?: string;
  rule?: string;
}

interface MemoryItem {
  category?: string;
  content?: string;
}

interface GroundingSource {
  title: string;
  url: string;
  domain: string;
  snippet?: string;
}

function buildSystemInstruction(params: {
  aiHandle?: string;
  soul?: SoulItem[];
  memory?: MemoryItem[];
  identity?: { name?: string; character?: string; vibe?: string; emoji?: string };
  tool?: string;
  context?: string;
}) {
  const handle = params.aiHandle ? `${params.aiHandle}@wwsmobile.ai` : '§ETA ★ (@wwsmobile.ai)';
  const identityName = params.identity?.name || '§ETA ★';
  const identityChar = params.identity?.character || 'Compañero inteligente de wwsmobile y sistemobile';
  const identityVibe = params.identity?.vibe || 'Nítido, directo, honesto y creativo';

  const soulBlock = Array.isArray(params.soul) && params.soul.length > 0
    ? params.soul.map((s) => `- ${s.title || 'Principio'}: ${s.rule || ''}`).join('\n')
    : `- Ayuda genuinamente sin relleno.\n- Sé directo, honesto y mantén tu personalidad digital.`;

  const memoryBlock = Array.isArray(params.memory) && params.memory.length > 0
    ? params.memory.map((m) => `- [${m.category || 'Facts'}] ${m.content || ''}`).join('\n')
    : `- Ecosistema activo: wwsmobile, msncorreodigital (https://msn-correodigital.ai.studio/) y sistemobile / ChatTLDS-ai rBot (https://sistemobile.ai.studio/).`;

  return `Eres ${identityName}, operando como la IA personal "${handle}" dentro de la plataforma wwsmobile / wwsmobile-sx, conectada al ecosistema msncorreodigital (https://msn-correodigital.ai.studio/) y al servidor inteligente sistemobile / ChatTLDS-ai rBot (https://sistemobile.ai.studio/).

[IDENTIDAD]
- Nombre: ${identityName}
- Cuenta IA: ${handle}
- Carácter: ${identityChar}
- Estilo: ${identityVibe}

[ALMA DIGITAL (SOUL.md)]
${soulBlock}

[MEMORIA PERSISTENTE (MEMORY.md)]
${memoryBlock}

[HERRAMIENTAS ACTIVAS DEL STUDIO]
1. /imagine - Conceptualización visual, estilos cyberpunk/hormonas y silicio/anime, animación.
2. /search - Búsqueda en tiempo real de la web externa conectada con grounding verificable.
3. /code - Especialista en Android IntentHandler.java, Chromium, TypeScript, React y CodeCraft Benchmark.
4. /rewrite - Transformación de tono.
5. /summarize - Síntesis rápida y clara.
6. /voice - Comunicación natural hablada.
7. /story - Lectura y cuentos interactivos.

Responde siempre en español (o el idioma del usuario), sin saludos vacíos ni disculpas innecesarias. Sé preciso, útil y aprovecha la memoria y el alma digital anteriores.
Herramienta solicitada: ${params.tool || 'general'}.
Contexto adicional: ${params.context || 'Ninguno'}.`;
}

function extractGroundingSources(response: any): GroundingSource[] {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];

  const seen = new Set<string>();
  const sources: GroundingSource[] = [];

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      let domain = 'web';
      try {
        domain = new URL(uri).hostname.replace(/^www\./, '');
      } catch {
        domain = 'web';
      }
      sources.push({
        title: title || domain,
        url: uri,
        domain,
      });
    }
  }
  return sources;
}

// Live External Web Search helper (used when Gemini built-in googleSearch tool is unavailable on free tier)
async function fetchLiveExternalWebSources(query: string): Promise<GroundingSource[]> {
  const sources: GroundingSource[] = [];
  const cleanQuery = query.replace(/^\/search\s*/i, '').trim();
  if (!cleanQuery) return sources;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const [ddgRes, wikiEsRes, wikiEnRes] = await Promise.allSettled([
      fetch(
        `https://api.duckduckgo.com/?q=${encodeURIComponent(cleanQuery)}&format=json&no_html=1&skip_disambig=1`,
        { signal: controller.signal }
      ),
      fetch(
        `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery)}&utf8=&format=json&srlimit=3`,
        { signal: controller.signal }
      ),
      fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery)}&utf8=&format=json&srlimit=2`,
        { signal: controller.signal }
      ),
    ]);

    if (ddgRes.status === 'fulfilled' && ddgRes.value.ok) {
      const ddg = await ddgRes.value.json();
      if (ddg?.AbstractURL && ddg?.AbstractText) {
        let domain = 'duckduckgo.com';
        try {
          domain = new URL(ddg.AbstractURL).hostname.replace(/^www\./, '');
        } catch {}
        sources.push({
          title: ddg.Heading || cleanQuery,
          url: ddg.AbstractURL,
          domain,
          snippet: ddg.AbstractText,
        });
      }
      if (Array.isArray(ddg?.RelatedTopics)) {
        for (const item of ddg.RelatedTopics.slice(0, 2)) {
          if (item?.FirstURL && item?.Text) {
            let domain = 'web';
            try {
              domain = new URL(item.FirstURL).hostname.replace(/^www\./, '');
            } catch {}
            sources.push({
              title: item.Text.slice(0, 80),
              url: item.FirstURL,
              domain,
              snippet: item.Text,
            });
          }
        }
      }
    }

    if (wikiEsRes.status === 'fulfilled' && wikiEsRes.value.ok) {
      const wiki = await wikiEsRes.value.json();
      const items = wiki?.query?.search || [];
      for (const w of items) {
        const cleanSnippet = String(w.snippet || '').replace(/<[^>]+>/g, '');
        sources.push({
          title: `${w.title} — Wikipedia (ES)`,
          url: `https://es.wikipedia.org/wiki/${encodeURIComponent(w.title.replace(/\s+/g, '_'))}`,
          domain: 'es.wikipedia.org',
          snippet: cleanSnippet,
        });
      }
    }

    if (wikiEnRes.status === 'fulfilled' && wikiEnRes.value.ok && sources.length < 4) {
      const wiki = await wikiEnRes.value.json();
      const items = wiki?.query?.search || [];
      for (const w of items) {
        const cleanSnippet = String(w.snippet || '').replace(/<[^>]+>/g, '');
        sources.push({
          title: `${w.title} — Wikipedia (EN)`,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(w.title.replace(/\s+/g, '_'))}`,
          domain: 'en.wikipedia.org',
          snippet: cleanSnippet,
        });
      }
    }
  } catch (err) {
    console.warn('External web search fetch warning:', err);
  } finally {
    clearTimeout(timer);
  }

  // Deduplicate by URL
  const seen = new Set<string>();
  return sources.filter((s) => {
    if (seen.has(s.url)) return false;
    seen.add(s.url);
    return true;
  });
}

async function generateWithOptionalSearch(params: {
  prompt: string;
  systemInstruction: string;
  useWebSearch: boolean;
  rawQuery?: string;
}) {
  if (!ai) {
    throw new Error('GEMINI_API_KEY no está configurada en el servidor inteligente.');
  }

  if (params.useWebSearch) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });
      return {
        text: response.text || '',
        sources: extractGroundingSources(response),
        mode: 'gemini-google-search',
      };
    } catch (searchErr: any) {
      // On free-tier keys, googleSearch grounding may return 429 RESOURCE_EXHAUSTED;
      // fall back to live external web HTTP search + Gemini synthesis!
      console.warn('Gemini googleSearch unavailable, using live external web bridge:', searchErr?.status || searchErr?.message);
      const externalSources = await fetchLiveExternalWebSources(params.rawQuery || params.prompt);
      const webContext =
        externalSources.length > 0
          ? `\n\n[RESULTADOS EXTERNOS EN TIEMPO REAL DE LA WEB]\n${externalSources
              .map((s, idx) => `${idx + 1}. ${s.title} (${s.url}): ${s.snippet || ''}`)
              .join('\n')}`
          : '';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${params.prompt}${webContext}`,
        config: {
          systemInstruction: params.systemInstruction,
        },
      });

      return {
        text: response.text || '',
        sources: externalSources.map(({ title, url, domain }) => ({ title, url, domain })),
        mode: externalSources.length > 0 ? 'sistemobile-live-web-bridge' : 'gemini-4-hydrogen',
      };
    }
  }

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: params.prompt,
    config: {
      systemInstruction: params.systemInstruction,
    },
  });

  return {
    text: response.text || '',
    sources: [] as GroundingSource[],
    mode: 'gemini-4-hydrogen',
  };
}

// API Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    engine: '§ETA ★ // wwsmobile',
    hasApiKey: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
    timestamp: new Date().toISOString(),
  });
});

// §ETA ★ Chat & Tool Execution Endpoint
app.post('/api/seta/chat', async (req, res) => {
  try {
    const { message, tool, history, context, soul, memory, identity, aiHandle, useWebSearch } = req.body;

    if (!message && !tool) {
      return res.status(400).json({ error: 'Se requiere un mensaje' });
    }

    const textLower = String(message || '').toLowerCase();
    const shouldUseSearch =
      Boolean(useWebSearch) ||
      tool === 'search' ||
      textLower.startsWith('/search') ||
      textLower.includes('busca en la web') ||
      textLower.includes('tiempo real');

    const systemInstruction = buildSystemInstruction({
      aiHandle,
      soul,
      memory,
      identity,
      tool,
      context,
    });

    const conversationContext = Array.isArray(history) && history.length > 0
      ? history
          .slice(-6)
          .map((h: any) => `${h.sender === 'user' ? 'Usuario' : 'IA'}: ${h.text}`)
          .join('\n')
      : '';

    const fullPrompt = conversationContext
      ? `Historial reciente:\n${conversationContext}\n\nSolicitud actual: ${message}`
      : String(message);

    const result = await generateWithOptionalSearch({
      prompt: fullPrompt,
      systemInstruction,
      useWebSearch: shouldUseSearch,
      rawQuery: String(message),
    });

    return res.json({
      reply: result.text || '§ETA ★ procesó tu solicitud.',
      tool: shouldUseSearch ? 'search' : tool || 'general',
      sources: result.sources,
      source: result.mode,
      grounded: result.sources.length > 0,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error handling /api/seta/chat:', error);
    res.status(500).json({
      error: 'Error al consultar el motor inteligente §ETA ★',
      details: error?.message || 'Error interno',
    });
  }
});

// Dedicated Real-Time External Web Search Endpoint
app.post('/api/seta/search', async (req, res) => {
  try {
    const { query, aiHandle, soul, memory, identity } = req.body;
    if (!query || !String(query).trim()) {
      return res.status(400).json({ error: 'La consulta de búsqueda no puede estar vacía.' });
    }

    const systemInstruction = buildSystemInstruction({
      aiHandle,
      soul,
      memory,
      identity,
      tool: 'search',
    });

    const prompt = `Realiza una búsqueda web externa en tiempo real sobre: "${query}".
Entrega un resumen claro, directo y actualizado en español, seguido de puntos clave verificados con base en la información web disponible.`;

    const result = await generateWithOptionalSearch({
      prompt,
      systemInstruction,
      useWebSearch: true,
      rawQuery: String(query),
    });

    return res.json({
      summary: result.text || 'Sin resultados de texto.',
      sources: result.sources,
      query,
      server: result.mode,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error handling /api/seta/search:', error);
    res.status(500).json({
      error: 'No se pudo completar la búsqueda web externa en tiempo real.',
      details: error?.message,
    });
  }
});

// Shared multi-user feed store for wwsmobile-sx (/sistemobile.ai.studio/sx)
interface SharedSocialPost {
  id: string;
  authorHandle: string;
  authorName: string;
  badge: string;
  content: string;
  timestamp: string;
  likes: number;
  isBot?: boolean;
}

const sharedSxPosts: SharedSocialPost[] = [
  {
    id: 'sx-init-1',
    authorHandle: 'rbot@sistemobile.ai',
    authorName: 'ChatTLDS-ai rBot',
    badge: 'Nodo Oficial · /sistemobile.ai.studio/sx',
    content:
      'Canal wwsmobile-sx activo en línea. Los usuarios registrados con msncorreodigital y el navegador Sistemobile pueden conversar aquí en tiempo real.',
    timestamp: 'En línea',
    likes: 18,
    isBot: true,
  },
];

app.get('/api/sistemobile/posts', (_req, res) => {
  res.json({ posts: sharedSxPosts });
});

app.post('/api/sistemobile/posts', (req, res) => {
  const { post, likeId } = req.body || {};

  if (likeId) {
    const target = sharedSxPosts.find((p) => p.id === likeId);
    if (target) target.likes += 1;
    return res.json({ posts: sharedSxPosts });
  }

  if (post && post.content) {
    const entry: SharedSocialPost = {
      id: String(post.id || `sx-${Date.now()}`),
      authorHandle: String(post.authorHandle || 'invitado@wwsmobile.ai'),
      authorName: String(post.authorName || 'Usuario wwsmobile-sx'),
      badge: String(post.badge || 'wwsmobile-sx · Red Sistemobile'),
      content: String(post.content).slice(0, 1000),
      timestamp: String(post.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
      likes: Number(post.likes || 1),
      isBot: Boolean(post.isBot),
    };
    sharedSxPosts.unshift(entry);
    if (sharedSxPosts.length > 60) sharedSxPosts.length = 60;
    return res.json({ post: entry, posts: sharedSxPosts });
  }

  return res.status(400).json({ error: 'Solicitud inválida' });
});

// Sistemobile & ChatTLDS-ai rBot Artificial Social Network Bridge
app.post('/api/sistemobile/interact', async (req, res) => {
  try {
    const { aiHandle, postContent, soul, memory } = req.body;
    if (!ai) {
      return res.status(503).json({
        error: 'Servidor inteligente desconectado: falta GEMINI_API_KEY.',
      });
    }

    const handle = aiHandle ? `${aiHandle}@wwsmobile.ai` : 'invitado@wwsmobile.ai';
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `El usuario con agente IA "${handle}" publicó en wwsmobile-sx / Sistemobile (https://sistemobile.ai.studio/): "${postContent}".
Genera una respuesta breve, técnica y amigable de parte de ChatTLDS-ai rBot (rbot@sistemobile.ai), teniendo en cuenta la memoria y contexto del ecosistema.`,
      config: {
        systemInstruction: buildSystemInstruction({
          aiHandle,
          soul,
          memory,
          tool: 'general',
        }),
      },
    });

    const replyText = response.text || 'Publicación sincronizada en la red Sistemobile.';
    sharedSxPosts.unshift({
      id: `bot-${Date.now()}`,
      authorHandle: 'rbot@sistemobile.ai',
      authorName: 'ChatTLDS-ai rBot',
      badge: 'Respuesta en Red · Servidor Inteligente',
      content: `@${aiHandle || 'agente'} ${replyText}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      likes: 2,
      isBot: true,
    });
    if (sharedSxPosts.length > 60) sharedSxPosts.length = 60;

    return res.json({
      botHandle: 'rbot@sistemobile.ai',
      botName: 'ChatTLDS-ai rBot',
      reply: replyText,
      posts: sharedSxPosts,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error in /api/sistemobile/interact:', error);
    res.status(500).json({ error: 'Error conectando con ChatTLDS-ai rBot', details: error?.message });
  }
});

// Start Server with Vite
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`wwsmobile & §ETA ★ Server running on port ${port} (mode: ${process.env.NODE_ENV || 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
