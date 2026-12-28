import React, { useState } from 'react';
import { Search, Compass, PlusSquare, MessageCircle } from 'lucide-react';
import { ExternalChannelMessage, InstavipPost } from './types';

interface ExploreViewProps {
  posts: InstavipPost[];
  externalMessages: ExternalChannelMessage[];
  mediaUrls: Record<string, string>;
  onOpenCreate: () => void;
  onOpenMessages: () => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  posts,
  externalMessages,
  mediaUrls,
  onOpenCreate,
  onOpenMessages,
}) => {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const filteredPosts = posts.filter((p) => {
    if (!q) return true;
    return (
      p.caption.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q)) ||
      (p.location || '').toLowerCase().includes(q) ||
      p.authorName.toLowerCase().includes(q)
    );
  });

  const filteredMsgs = q
    ? externalMessages.filter(
        (m) =>
          m.contactName.toLowerCase().includes(q) ||
          m.recipient.toLowerCase().includes(q) ||
          m.text.toLowerCase().includes(q)
      )
    : [];

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar en tus publicaciones, etiquetas, ubicaciones o mensajes..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-black/55 border border-white/15 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-pink-400"
        />
      </div>

      {filteredPosts.length === 0 ? (
        <div className="rounded-3xl border border-white/15 bg-black/45 p-10 text-center space-y-3">
          <Compass className="w-10 h-10 text-neutral-500 mx-auto" />
          <div className="text-sm font-bold text-white">
            {posts.length === 0
              ? 'Aún no hay contenido para explorar'
              : 'Sin coincidencias para tu búsqueda'}
          </div>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            {posts.length === 0
              ? 'Crea tus primeras publicaciones o reels reales; aparecerán aquí para buscarlas y organizarlas.'
              : 'Prueba con otra palabra clave o etiqueta.'}
          </p>
          {posts.length === 0 && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 text-white font-bold text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PlusSquare className="w-4 h-4" />
              <span>Crear publicación</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {filteredPosts.map((post) => {
            const url = mediaUrls[post.mediaId];
            return (
              <div
                key={post.id}
                className="relative aspect-square rounded-2xl overflow-hidden bg-black border border-white/15 group"
              >
                {url && post.mediaType === 'video' ? (
                  <video src={url} muted className="w-full h-full object-cover" />
                ) : url ? (
                  <img src={url} alt={post.caption} className="w-full h-full object-cover" />
                ) : null}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end text-xs">
                  <p className="text-white line-clamp-2">{post.caption || 'Sin descripción'}</p>
                  {post.tags.length > 0 && (
                    <div className="text-[10px] font-mono text-pink-300 mt-1 truncate">
                      {post.tags.map((t) => `#${t}`).join(' ')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredMsgs.length > 0 && (
        <div className="rounded-2xl border border-sky-400/30 bg-black/50 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono text-sky-300">
            <span className="flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4" />
              <span>Mensajes encontrados ({filteredMsgs.length})</span>
            </span>
            <button
              type="button"
              onClick={onOpenMessages}
              className="underline cursor-pointer"
            >
              Ver todos
            </button>
          </div>
          {filteredMsgs.slice(0, 5).map((m) => (
            <div key={m.id} className="p-2.5 rounded-xl bg-white/5 text-xs space-y-0.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{m.contactName}</span>
                <span className="text-[10px] font-mono text-neutral-400">
                  {m.channel === 'whatsapp' ? 'WhatsApp' : 'Telegram'} · {m.timestamp}
                </span>
              </div>
              <p className="text-neutral-300">{m.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
