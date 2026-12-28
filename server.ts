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

// LDtel GIA Story Studio: real server-side image vision description endpoint
app.post('/api/ldtel/gia-vision', async (req, res) => {
  try {
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY no está configurada en el servidor inteligente.',
      });
    }

    const { imageDataUrl, prompt } = req.body || {};
    if (typeof imageDataUrl !== 'string') {
      return res.status(400).json({ error: 'Se requiere una imagen válida en formato data URL.' });
    }

    const match = imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Formato de imagen no compatible. Usa JPEG, PNG, WEBP o GIF.' });
    }

    const mimeType = match[1];
    const base64Data = match[2];
    const userPrompt =
      typeof prompt === 'string' && prompt.trim()
        ? prompt.trim().slice(0, 600)
        : 'Describe brevemente y en español lo que ves en esta imagen, en un tono creativo para una historia de LDtel.';

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        {
          role: 'user',
          parts: [
            { text: userPrompt },
            { inlineData: { mimeType, data: base64Data } },
          ],
        },
      ],
    });

    return res.json({
      description: response.text || 'No se pudo generar una descripción para la imagen.',
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error handling /api/ldtel/gia-vision:', error);
    res.status(500).json({
      error: 'No se pudo analizar la imagen con GIA.',
      details: error?.message || 'Error interno',
    });
  }
});

// GIA · Scaner Muse AI - Solaris GAMETA Core: real server-side multimodal analysis endpoint
app.post('/api/gia/muse-analyze', async (req, res) => {
  try {
    if (!ai) {
      return res.status(503).json({
        error: 'La IA del servidor no está disponible: falta configurar GEMINI_API_KEY.',
      });
    }

    const {
      prompt,
      mode = 'scan',
      toolMode,
      soulMd,
      memoryContext,
      conversationHistory,
      fileDataUrl,
      fileName,
      textContent,
      audioDataUrl,
      detectedCodes,
    } = req.body || {};

    const cleanPrompt = typeof prompt === 'string' ? prompt.trim().slice(0, 4000) : '';
    const cleanTextContent =
      typeof textContent === 'string' ? textContent.trim().slice(0, 30000) : '';
    const cleanSoulMd = typeof soulMd === 'string' ? soulMd.trim().slice(0, 3000) : '';
    const cleanMemoryContext =
      typeof memoryContext === 'string' ? memoryContext.trim().slice(0, 2000) : '';
    const cleanHistory = Array.isArray(conversationHistory)
      ? conversationHistory
          .slice(-8)
          .filter(
            (m: any) =>
              m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .map(
            (m: any) =>
              `${m.role === 'user' ? 'Usuario' : 'GIA'}: ${String(m.text).trim().slice(0, 900)}`
          )
          .join('\n')
      : '';
    const codesList = Array.isArray(detectedCodes)
      ? detectedCodes
          .slice(0, 20)
          .filter((c: any) => c && typeof c.rawValue === 'string')
          .map((c: any) => `- [${String(c.format || 'código')}] ${c.rawValue}`)
          .join('\n')
      : '';

    const inputParts: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'document'; mime_type: string; data: string }
      | { type: 'audio'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (typeof fileDataUrl === 'string' && fileDataUrl.length > 0) {
      const imgMatch = fileDataUrl.match(
        /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/
      );
      const pdfMatch = fileDataUrl.match(
        /^data:(application\/pdf);base64,([A-Za-z0-9+/=]+)$/
      );

      if (imgMatch) {
        inputParts.push({
          type: 'image',
          mime_type: imgMatch[1],
          data: imgMatch[2],
        });
      } else if (pdfMatch) {
        inputParts.push({
          type: 'document',
          mime_type: pdfMatch[1],
          data: pdfMatch[2],
        });
      } else {
        return res.status(400).json({
          error:
            'Formato de archivo no compatible. Sube una imagen (JPEG, PNG, WEBP, GIF), un PDF o un archivo de texto.',
        });
      }
    }

    if (typeof audioDataUrl === 'string' && audioDataUrl.length > 0) {
      const audioMatch = audioDataUrl.match(
        /^data:(audio\/(?:webm|ogg|mp4|mpeg|wav|aac)(?:;codecs=[^;]+)?);base64,([A-Za-z0-9+/=]+)$/i
      );
      if (!audioMatch) {
        return res.status(400).json({
          error: 'Formato de audio no compatible para análisis.',
        });
      }
      const normalizedMime = audioMatch[1].split(';')[0].toLowerCase();
      inputParts.push({
        type: 'audio',
        mime_type: normalizedMime,
        data: audioMatch[2],
      });
    }

    const modeInstructions: Record<string, string> = {
      chat: 'Responde como núcleo conversacional GAMETA/GIA en español, claro, útil y honesto.',
      scan: 'Realiza un escaneo visual detallado: describe qué aparece, objetos clave, texto visible y detalles útiles.',
      ocr: 'Extrae con precisión todo el texto visible (OCR) respetando el orden y estructura original; añade una breve síntesis al final si ayuda.',
      code: 'Analiza el código, terminal, error o diagrama técnico: identifica lenguaje, posibles fallos, riesgos y mejoras concretas.',
      codes: 'Verifica e interpreta los códigos QR/barras detectados o visibles en la imagen (URLs, identificadores, formato y precauciones si hay enlaces).',
      document: 'Resume la estructura, puntos clave, fechas, cifras y acciones principales del documento o archivo.',
    };

    const toolInstructions: Record<string, string> = {
      html: 'Herramienta HTML: genera o edita HTML5 limpio, semántico y accesible (sin scripts inseguros ni claves). Devuelve el código dentro de un bloque ```html ... ``` listo para copiar o descargar.',
      json: 'Herramienta JSON: genera, valida o transforma JSON estricto y bien formateado. Devuelve únicamente JSON válido dentro de un bloque ```json ... ``` (y si el JSON original tenía errores, explícalo brevemente antes o después).',
      'svg-sticker':
        'Herramienta Sticker SVG: diseña un SVG vectorial autocontenido (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">...</svg>) limpio, sin <script> ni handlers inline, dentro de un bloque ```svg ... ```.',
      script:
        'Herramienta Script: redacta o corrige un script claro, comentado y seguro (solo código para revisión/descarga, sin llamadas destructivas) dentro de un bloque de código con su lenguaje.',
      'camera-describe':
        'Herramienta Describir imagen de cámara: describe con precisión objetiva los elementos visibles, texto legible, colores, entorno y detalles relevantes de la fotografía capturada o cargada.',
    };

    const selectedModeInstruction =
      (toolMode && toolInstructions[String(toolMode)]) ||
      modeInstructions[String(mode)] ||
      modeInstructions.scan;

    const textSections: string[] = [
      `Modo activo: ${String(toolMode || mode)}. ${selectedModeInstruction}`,
    ];
    if (cleanMemoryContext) {
      textSections.push(`Memoria local fijada por el usuario:\n${cleanMemoryContext}`);
    }
    if (cleanHistory) {
      textSections.push(`Contexto reciente de la conversación:\n${cleanHistory}`);
    }
    if (fileName) {
      textSections.push(`Nombre del archivo adjunto: ${String(fileName).slice(0, 180)}`);
    }
    if (codesList) {
      textSections.push(`Códigos QR/barras detectados localmente con BarcodeDetector:\n${codesList}`);
    }
    if (cleanTextContent) {
      textSections.push(`Contenido de texto/código adjunto:\n\`\`\`\n${cleanTextContent}\n\`\`\``);
    }
    if (cleanPrompt) {
      textSections.push(`Solicitud del usuario: ${cleanPrompt}`);
    } else if (inputParts.some((p) => p.type === 'audio')) {
      textSections.push(
        'Transcribe lo dictado en el audio en español y responde directamente a la consulta o instrucción.'
      );
    } else {
      textSections.push('Analiza el contenido adjunto y entrega un resultado claro y accionable.');
    }

    if (inputParts.length === 0 && !cleanPrompt && !cleanTextContent && !codesList) {
      return res.status(400).json({
        error: 'Adjunta una imagen/archivo, captura una foto o escribe/dicta una consulta para analizar.',
      });
    }

    inputParts.push({
      type: 'text',
      text: textSections.join('\n\n'),
    });

    const systemInstruction = `Eres «Scaner Muse AI - Solaris GAMETA Core» (módulo GIA integrado en Wesxapp / LDtel).
Responde siempre en español (salvo que el usuario pida otro idioma), de forma clara, precisa, estructurada y honesta.
Reglas estrictas:
- Analiza únicamente lo que realmente está en la imagen, documento, audio, códigos detectados o texto enviado.
- Nunca inventes datos, URLs, códigos QR, lecturas ni cifras que no estén presentes.
- Si algo es ilegible o falta información, dilo explícitamente.${
      cleanSoulMd
        ? `\n\nDirectrices e identidad personalizadas por el usuario (soul.md):\n${cleanSoulMd}`
        : ''
    }`;

    const SERVER_TIMEOUT_MS = 25000;
    const serverAbort = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      serverAbort.abort();
    }, SERVER_TIMEOUT_MS);

    const onClientClose = () => {
      if (!res.writableEnded) {
        serverAbort.abort();
      }
    };
    res.on('close', onClientClose);

    const modelName = 'gemini-3.5-flash-lite';
    let interaction: Awaited<ReturnType<typeof ai.interactions.create>>;
    try {
      const timeoutPromise = new Promise<never>((_resolve, reject) => {
        serverAbort.signal.addEventListener(
          'abort',
          () => {
            reject(
              new Error(
                timedOut
                  ? 'La IA del servidor superó el tiempo límite de 25 segundos.'
                  : 'La solicitud fue cancelada por el cliente.'
              )
            );
          },
          { once: true }
        );
      });

      interaction = await Promise.race([
        ai.interactions.create(
          {
            model: modelName,
            input: inputParts,
            system_instruction: systemInstruction,
            store: false,
          },
          {
            signal: serverAbort.signal,
            timeout: SERVER_TIMEOUT_MS,
          }
        ),
        timeoutPromise,
      ]);
    } finally {
      clearTimeout(timeoutId);
      res.off('close', onClientClose);
    }

    const analysisText = interaction.output_text?.trim();
    if (!analysisText) {
      return res.status(502).json({
        error: 'La IA no devolvió texto de análisis para esta entrada.',
      });
    }

    return res.json({
      analysis: analysisText,
      model: modelName,
      interactionId: interaction.id,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error handling /api/gia/muse-analyze:', error);
    const isTimeout =
      error?.name === 'AbortError' ||
      error?.name === 'TimeoutError' ||
      String(error?.message || '').toLowerCase().includes('tiempo límite') ||
      String(error?.message || '').toLowerCase().includes('timed out');
    if (res.headersSent) return;
    const status = isTimeout ? 504 : Number(error?.status) || 500;
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: isTimeout
        ? 'La IA del servidor tardó demasiado en responder (límite de 25 s). Inténtalo de nuevo.'
        : 'No se pudo completar el análisis con GIA · Scaner Muse AI.',
      details: error?.message || 'Error interno del servidor',
    });
  }
});

// GAMETA GIA: private message drafting & style suggestion for Wesxapp chat
app.post('/api/gia/rewrite', async (req, res) => {
  try {
    if (!ai) {
      return res.status(503).json({
        error: 'La IA del servidor no está disponible: falta configurar GEMINI_API_KEY.',
      });
    }

    const { draft, style = 'Natural', contactName } = req.body || {};
    const cleanDraft = typeof draft === 'string' ? draft.trim().slice(0, 1500) : '';
    const cleanStyle = typeof style === 'string' ? style.trim().slice(0, 40) : 'Natural';
    const cleanContact = typeof contactName === 'string' ? contactName.trim().slice(0, 80) : '';

    if (!cleanDraft) {
      return res.status(400).json({
        error: 'Escribe una idea o borrador de mensaje para que GAMETA GIA te sugiera una mejor redacción.',
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const onClientClose = () => {
      if (!res.writableEnded) controller.abort();
    };
    res.on('close', onClientClose);

    try {
      const prompt = `Reescribe y mejora este borrador de mensaje de chat${
        cleanContact ? ` para "${cleanContact}"` : ''
      } con estilo "${cleanStyle}".
Devuelve únicamente el mensaje sugerido listo para copiar o enviar, sin comillas externas ni explicaciones largas.

Borrador del usuario:
${cleanDraft}`;

      const interaction = await Promise.race([
        ai.interactions.create(
          {
            model: 'gemini-3.5-flash-lite',
            input: prompt,
            system_instruction:
              'Eres GAMETA GIA, asistente privado de redacción. Responde en español con un solo mensaje claro, natural y fiel a la intención del usuario.',
            store: false,
          },
          { signal: controller.signal, timeout: 20000 }
        ),
        new Promise<never>((_resolve, reject) => {
          controller.signal.addEventListener(
            'abort',
            () => reject(new Error('Tiempo límite agotado al generar sugerencia.')),
            { once: true }
          );
        }),
      ]);

      const suggestion = interaction.output_text?.trim();
      if (!suggestion) {
        return res.status(502).json({ error: 'GAMETA GIA no devolvió ninguna sugerencia.' });
      }

      return res.json({
        suggestion,
        style: cleanStyle,
        model: 'gemini-3.5-flash-lite',
      });
    } finally {
      clearTimeout(timeoutId);
      res.off('close', onClientClose);
    }
  } catch (error: any) {
    if (res.headersSent) return;
    const isTimeout =
      error?.name === 'AbortError' ||
      String(error?.message || '').toLowerCase().includes('tiempo límite');
    return res.status(isTimeout ? 504 : 500).json({
      error: isTimeout
        ? 'GAMETA GIA tardó demasiado en responder. Inténtalo de nuevo.'
        : 'No se pudo generar la sugerencia con GAMETA GIA.',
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

const sharedSxPosts: SharedSocialPost[] = [];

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
