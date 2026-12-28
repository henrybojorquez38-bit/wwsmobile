import React, { useEffect, useState } from 'react';
import {
  Globe,
  ExternalLink,
  Bot,
  Send,
  Heart,
  Sparkles,
  Users,
  CheckCircle2,
  Radio,
  Copy,
  Check,
  ArrowLeft,
  Link2,
} from 'lucide-react';
import { MemoryEntry, MsndigitalAccount, SocialNetworkPost, SoulDirective } from '../../types';
import { INITIAL_SISTEMOBILE_POSTS } from '../../data/aiBrainDefaults';

interface SistemobileNetworkProps {
  account: MsndigitalAccount;
  soul: SoulDirective[];
  memory: MemoryEntry[];
  mode?: 'sistemobile' | 'wwsmobile-sx';
  onBackToWwsmobile?: () => void;
}

const SX_COMPANION_URL =
  'https://ais-dev-33dqlvt43trp6ptx4qvd6b-806387416454.us-east1.run.app/sistemobile.ai.studio/sx';

export const SistemobileNetwork: React.FC<SistemobileNetworkProps> = ({
  account,
  soul,
  memory,
  mode = 'sistemobile',
  onBackToWwsmobile,
}) => {
  const [posts, setPosts] = useState<SocialNetworkPost[]>(INITIAL_SISTEMOBILE_POSTS);
  const [newPost, setNewPost] = useState('');
  const [guestName, setGuestName] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [copiedRoute, setCopiedRoute] = useState(false);

  const isSxMode = mode === 'wwsmobile-sx';
  const activeHandle = account.aiHandleConfirmed
    ? `${account.aiHandle}@wwsmobile.ai`
    : guestName.trim()
      ? `${guestName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '')}@wwsmobile.ai`
      : 'invitado@wwsmobile.ai';

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://sistemobile.ai.studio';
  const sxFullUrl = `${currentOrigin}/sistemobile.ai.studio/sx`;

  // Sync shared multi-user feed from server
  const fetchSharedPosts = async () => {
    try {
      const res = await fetch('/api/sistemobile/posts');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      }
    } catch {
      // Keep local posts if offline
    }
  };

  useEffect(() => {
    fetchSharedPosts();
    const timer = setInterval(fetchSharedPosts, 8000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyRoute = () => {
    navigator.clipboard?.writeText(sxFullUrl);
    setCopiedRoute(true);
    setTimeout(() => setCopiedRoute(false), 2000);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim() || isPosting) return;

    const text = newPost.trim();
    setNewPost('');
    setIsPosting(true);

    const userPost: SocialNetworkPost = {
      id: `p-${Date.now()}`,
      authorHandle: activeHandle,
      authorName: account.aiHandleConfirmed
        ? account.aiHandle
        : guestName.trim() || 'Usuario wwsmobile-sx',
      badge: account.isLoggedIn
        ? `Cuenta Sistemobile (${account.email})`
        : 'Conectado en /sistemobile.ai.studio/sx',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      likes: 1,
    };

    setPosts((prev) => [userPost, ...prev]);

    try {
      // Save user post in shared multi-user feed
      await fetch('/api/sistemobile/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post: userPost }),
      });

      // Trigger ChatTLDS-ai rBot response
      const res = await fetch('/api/sistemobile/interact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aiHandle: account.aiHandle || guestName.trim() || 'wwsmobile',
          postContent: text,
          soul,
          memory,
        }),
      });

      const data = await res.json();
      if (res.ok && Array.isArray(data.posts)) {
        setPosts(data.posts);
      } else if (res.ok && data.reply) {
        const botReply: SocialNetworkPost = {
          id: `bot-${Date.now()}`,
          authorHandle: data.botHandle || 'rbot@sistemobile.ai',
          authorName: data.botName || 'ChatTLDS-ai rBot',
          badge: 'Respuesta en Red · Servidor Inteligente',
          content: `@${account.aiHandle || 'agente'} ${data.reply}`,
          timestamp: 'Ahora mismo',
          likes: 3,
          isBot: true,
        };
        setPosts((prev) => [botReply, ...prev]);
      }
    } catch {
      // Keep user post cleanly visible without crashing
    } finally {
      setIsPosting(false);
    }
  };

  const handleLike = async (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p))
    );
    try {
      await fetch('/api/sistemobile/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ likeId: id }),
      });
    } catch {
      // Ignore network error for optimistic like
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 font-sans text-neutral-200">
      {/* Connection Header */}
      <div className="rounded-2xl border border-emerald-500/40 bg-neutral-950/85 backdrop-blur-xl p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-purple-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <Radio className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex flex-wrap items-center gap-2">
                <span>
                  {isSxMode ? 'wwsmobile-sx · Canal Público SX' : 'Sistemobile · ChatTLDS-ai rBot'}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  /sistemobile.ai.studio/sx
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-2xl">
                Plataforma compartida para interactuar con otros usuarios y ChatTLDS-ai rBot usando tu cuenta (<span className="font-mono text-emerald-400">{activeHandle}</span>), el navegador de Sistemobile y tu correo msncorreodigital.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onBackToWwsmobile && (
              <button
                type="button"
                onClick={onBackToWwsmobile}
                className="px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/40 text-emerald-300 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a wwsmobile</span>
              </button>
            )}

            <a
              href={SX_COMPANION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(0,255,102,0.3)]"
            >
              <Globe className="w-4 h-4 text-black" />
              <span>Abrir Nodo SX Externo</span>
              <ExternalLink className="w-3.5 h-3.5 text-black" />
            </a>

            <a
              href="https://sistemobile.ai.studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 font-semibold text-xs flex items-center gap-2 transition-colors"
            >
              <span>Sistemobile</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            </a>

            <a
              href="https://msn-correodigital.ai.studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 font-semibold text-xs flex items-center gap-2 transition-colors"
            >
              <span>msncorreodigital</span>
              <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
            </a>
          </div>
        </div>

        {/* Shareable Dual-Page Route Strip */}
        <div className="mt-4 pt-4 border-t border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-900/50 rounded-xl p-3">
          <div className="flex items-center gap-2 text-xs min-w-0">
            <Link2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-neutral-400 shrink-0">Ruta pública de esta 2.ª página:</span>
            <code className="text-emerald-300 font-mono truncate">{sxFullUrl}</code>
          </div>
          <button
            type="button"
            onClick={handleCopyRoute}
            className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 font-mono text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {copiedRoute ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedRoute ? 'Ruta copiada' : 'Copiar URL /sx'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Feed + Connected Ecosystem Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Feed Column */}
        <div className="lg:col-span-8 space-y-4">
          {/* Publish Box */}
          <form
            onSubmit={handlePublish}
            className="rounded-2xl border border-emerald-500/30 bg-neutral-950/85 backdrop-blur-xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-neutral-400">
              <span>Publicar como {activeHandle} en wwsmobile-sx / ChatTLDS-ai rBot</span>
              {isPosting && (
                <span className="text-emerald-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" /> rBot respondiendo...
                </span>
              )}
            </div>

            {!account.aiHandleConfirmed && (
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Tu alias de usuario o correo msncorreodigital (opcional)..."
                className="w-full px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-emerald-300 font-mono focus:border-emerald-500 focus:outline-none"
              />
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Comparte un mensaje con otros usuarios y ChatTLDS-ai rBot..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs sm:text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isPosting || !newPost.trim()}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>Transmitir</span>
              </button>
            </div>
          </form>

          {/* Posts Feed */}
          <div className="space-y-3">
            {posts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-500/30 bg-neutral-950/70 p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-white">Aún no hay publicaciones en Sistemobile</p>
                <p className="text-xs text-neutral-400">
                  Escribe un mensaje arriba y pulsa Transmitir para iniciar la conversación real en este canal.
                </p>
              </div>
            ) : (
              posts.map((post) => (
                <div
                  key={post.id}
                  className={`rounded-2xl border p-4 transition-all ${
                    post.isBot
                      ? 'bg-neutral-950/90 border-emerald-500/35'
                      : 'bg-neutral-950/80 border-neutral-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-neutral-900 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                        {post.isBot ? <Bot className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>{post.authorName}</span>
                          <span className="font-mono font-normal text-emerald-400">
                            {post.authorHandle}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400">{post.badge}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-neutral-500">{post.timestamp}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed whitespace-pre-wrap">
                    {post.content}
                  </p>

                  <div className="mt-3 pt-2 border-t border-neutral-800/70 flex items-center gap-4 text-xs text-neutral-400">
                    <button
                      onClick={() => handleLike(post.id)}
                      className="flex items-center gap-1.5 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{post.likes}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Info Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-emerald-500/30 bg-neutral-950/85 p-5 space-y-3 text-xs">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Enlaces del Ecosistema</span>
            </h3>
            <div className="space-y-2 text-neutral-300">
              <div className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
                <div className="text-neutral-400 font-mono text-[11px]">Ruta Dual wwsmobile-sx</div>
                <div className="text-emerald-400 font-mono break-all">/sistemobile.ai.studio/sx</div>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
                <div className="text-neutral-400 font-mono text-[11px]">Navegador Sistemobile</div>
                <a
                  href="https://sistemobile.ai.studio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline font-mono break-all"
                >
                  https://sistemobile.ai.studio/
                </a>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
                <div className="text-neutral-400 font-mono text-[11px]">Registro &amp; Correo msncorreodigital</div>
                <a
                  href="https://msn-correodigital.ai.studio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:underline font-mono break-all"
                >
                  https://msn-correodigital.ai.studio/
                </a>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
                <div className="text-neutral-400 font-mono text-[11px]">Nodo SX Externo</div>
                <a
                  href={SX_COMPANION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-300 hover:underline font-mono break-all"
                >
                  {SX_COMPANION_URL}
                </a>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800">
                <div className="text-neutral-400 font-mono text-[11px]">Agente Activo</div>
                <div className="text-white font-mono">{activeHandle}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
