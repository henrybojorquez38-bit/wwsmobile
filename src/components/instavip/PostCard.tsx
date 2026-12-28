import React, { useState, useRef } from 'react';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Trash2,
  MapPin,
  X,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { InstavipComment, InstavipPost } from './types';
import { buildExternalMessageUrl } from './storage';
import { useTvCast } from '../shared/useTvCast';
import { TvCastButton, TvCastSyncBar } from '../shared/TvCastControls';

interface PostCardProps {
  post: InstavipPost;
  mediaUrl?: string;
  avatarUrl?: string;
  liked: boolean;
  saved: boolean;
  comments: InstavipComment[];
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onDeletePost: (postId: string) => void;
  onShareRecorded: (
    post: InstavipPost,
    channel: 'whatsapp' | 'telegram' | 'copy',
    recipient?: string,
    contactName?: string,
    text?: string
  ) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  mediaUrl,
  avatarUrl,
  liked,
  saved,
  comments,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onDeletePost,
  onShareRecorded,
}) => {
  const [commentText, setCommentText] = useState('');
  const [showDetail, setShowDetail] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [shareRecipient, setShareRecipient] = useState('');
  const [shareContactName, setShareContactName] = useState('');
  const [copied, setCopied] = useState(false);
  const [lastShareUrl, setLastShareUrl] = useState('');
  const [showFeedCastBar, setShowFeedCastBar] = useState(false);

  const feedVideoRef = useRef<HTMLVideoElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const isVideoPost = post.mediaType === 'video' && Boolean(mediaUrl);

  const feedCast = useTvCast(feedVideoRef, isVideoPost ? mediaUrl : undefined);
  const modalCast = useTvCast(modalVideoRef, showDetail && isVideoPost ? mediaUrl : undefined);

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = commentText.trim();
    if (!clean) return;
    onAddComment(post.id, clean);
    setCommentText('');
  };

  const shareText = `${post.caption || 'Publicación en Instavip'}${
    post.location ? ` · ${post.location}` : ''
  }`;

  const handleExternalShare = (channel: 'whatsapp' | 'telegram') => {
    const recipient = shareRecipient.trim();
    const name = shareContactName.trim() || recipient || (channel === 'whatsapp' ? 'WhatsApp' : 'Telegram');
    const url = buildExternalMessageUrl(channel, recipient, shareText);
    setLastShareUrl(url);
    onShareRecorded(post, channel, recipient, name, shareText);
  };

  const handleCopyShare = () => {
    navigator.clipboard?.writeText(shareText);
    setCopied(true);
    onShareRecorded(post, 'copy');
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      <article className="rounded-3xl border border-white/15 bg-black/55 backdrop-blur-xl overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-pink-500 to-violet-500 shrink-0">
              <div className="w-full h-full rounded-full overflow-hidden bg-neutral-950 flex items-center justify-center text-xs font-bold text-pink-200">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={post.authorName} className="w-full h-full object-cover" />
                ) : (
                  (post.authorName || 'T').slice(0, 1).toUpperCase()
                )}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {post.authorName || 'Tu cuenta'}
              </div>
              <div className="text-[10px] font-mono text-neutral-400 flex items-center gap-1.5 truncate">
                <span>{post.createdAt}</span>
                {post.location && (
                  <span className="inline-flex items-center gap-0.5 text-pink-300 truncate">
                    <MapPin className="w-2.5 h-2.5" />
                    {post.location}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDeletePost(post.id)}
            className="p-2 rounded-full hover:bg-rose-950/70 text-neutral-400 hover:text-rose-300 cursor-pointer"
            title="Eliminar publicación"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Media */}
        <div
          className="bg-black cursor-pointer flex items-center justify-center max-h-[520px] overflow-hidden relative"
          onClick={() => setShowDetail(true)}
        >
          {mediaUrl && post.mediaType === 'video' ? (
            <video
              ref={feedVideoRef}
              src={mediaUrl}
              controls
              playsInline
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[520px] object-contain"
            />
          ) : mediaUrl ? (
            <img src={mediaUrl} alt={post.caption} className="w-full max-h-[520px] object-contain" />
          ) : (
            <div className="h-60 w-full flex items-center justify-center text-xs font-mono text-neutral-500">
              Cargando archivo guardado...
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleLike(post.id)}
                className={`flex items-center gap-1.5 text-xs font-mono cursor-pointer transition-transform active:scale-110 ${
                  liked ? 'text-rose-400' : 'text-neutral-200 hover:text-white'
                }`}
              >
                <Heart className={`w-5 h-5 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span>{post.likes}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDetail(true)}
                className="flex items-center gap-1.5 text-xs font-mono text-neutral-200 hover:text-white cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                <span>{comments.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowShare(true)}
                className="flex items-center gap-1.5 text-xs font-mono text-neutral-200 hover:text-sky-300 cursor-pointer"
                title="Compartir y guardar en historial"
              >
                <Send className="w-5 h-5" />
                {post.shares > 0 && <span>{post.shares}</span>}
              </button>

              {isVideoPost && (
                <TvCastButton
                  cast={feedCast}
                  compact
                  onClickExtra={() => setShowFeedCastBar(true)}
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(post.id)}
              className={`cursor-pointer ${
                saved ? 'text-amber-300' : 'text-neutral-300 hover:text-white'
              }`}
              title={saved ? 'Quitar de guardados' : 'Guardar publicación'}
            >
              <Bookmark className={`w-5 h-5 ${saved ? 'fill-amber-300' : ''}`} />
            </button>
          </div>

          {isVideoPost &&
            (showFeedCastBar ||
              feedCast.status === 'connected' ||
              feedCast.status === 'connecting' ||
              Boolean(feedCast.errorNotice)) && (
              <TvCastSyncBar cast={feedCast} hasVideo={true} compact />
            )}

          {post.caption && (
            <p className="text-xs sm:text-sm text-neutral-100 leading-relaxed">
              <span className="font-bold mr-1.5">{post.authorName || 'Tú'}</span>
              {post.caption}
            </p>
          )}

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <span key={t} className="text-[11px] font-mono text-pink-300">
                  #{t}
                </span>
              ))}
            </div>
          )}

          {comments.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-white/10">
              {comments.slice(-2).map((c) => (
                <div key={c.id} className="text-xs text-neutral-200">
                  <span className="font-bold mr-1.5 text-emerald-300">{c.author}</span>
                  <span>{c.text}</span>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmitComment} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Agrega un comentario..."
              className="flex-1 px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-pink-400"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="text-xs font-mono font-bold text-pink-300 hover:text-pink-200 disabled:opacity-40 cursor-pointer"
            >
              Publicar
            </button>
          </form>
        </div>
      </article>

      {/* Post Detail Modal */}
      {showDetail && (
        <div
          className="fixed inset-0 z-[75] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={() => setShowDetail(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] rounded-3xl border border-white/20 bg-neutral-950 overflow-hidden grid grid-cols-1 md:grid-cols-2"
          >
            <div className="bg-black flex items-center justify-center max-h-[55vh] md:max-h-[90vh]">
              {mediaUrl && post.mediaType === 'video' ? (
                <video
                  ref={modalVideoRef}
                  src={mediaUrl}
                  controls
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : mediaUrl ? (
                <img src={mediaUrl} alt={post.caption} className="w-full h-full object-contain" />
              ) : null}
            </div>

            <div className="flex flex-col max-h-[45vh] md:max-h-[90vh]">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-white truncate">{post.authorName || 'Tu cuenta'}</div>
                <div className="flex items-center gap-2">
                  {isVideoPost && <TvCastButton cast={modalCast} compact />}
                  <button
                    type="button"
                    onClick={() => setShowDetail(false)}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {isVideoPost && (
                <div className="p-3 border-b border-white/10">
                  <TvCastSyncBar cast={modalCast} hasVideo={true} compact />
                </div>
              )}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
                {post.caption && <p className="text-neutral-100">{post.caption}</p>}
                {comments.length === 0 ? (
                  <p className="text-neutral-500 font-mono">Aún no hay comentarios.</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="p-2.5 rounded-xl bg-white/5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-emerald-300">{c.author}</span>
                        <span className="text-[10px] font-mono text-neutral-500">{c.createdAt}</span>
                      </div>
                      <p className="text-neutral-200">{c.text}</p>
                    </div>
                  ))
                )}
              </div>
              <form
                onSubmit={handleSubmitComment}
                className="p-3 border-t border-white/10 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Escribe un comentario..."
                  className="flex-1 px-3 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-pink-400"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="px-3 py-2 rounded-xl bg-pink-500 text-white font-bold text-xs cursor-pointer disabled:opacity-40"
                >
                  Enviar
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal (saves in app first, then offers wa.me/t.me) */}
      {showShare && (
        <div
          className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => {
            setShowShare(false);
            setLastShareUrl('');
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-pink-400/40 bg-neutral-950 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold font-mono text-white">Compartir publicación</h3>
              <button
                type="button"
                onClick={() => setShowShare(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <input
                type="text"
                value={shareContactName}
                onChange={(e) => setShareContactName(e.target.value)}
                placeholder="Nombre del contacto (opcional)"
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-pink-400"
              />
              <input
                type="text"
                value={shareRecipient}
                onChange={(e) => setShareRecipient(e.target.value)}
                placeholder="Número WhatsApp o @usuario Telegram"
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 font-mono text-white focus:outline-none focus:border-pink-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleExternalShare('whatsapp')}
                className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs font-mono cursor-pointer"
              >
                Guardar · WhatsApp
              </button>
              <button
                type="button"
                onClick={() => handleExternalShare('telegram')}
                className="py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-bold text-xs font-mono cursor-pointer"
              >
                Guardar · Telegram
              </button>
            </div>

            {lastShareUrl && (
              <a
                href={lastShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-xs font-mono text-white flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir enlace externo ahora</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleCopyShare}
              className="w-full py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-xs font-mono text-neutral-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Texto copiado' : 'Copiar texto del post'}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
