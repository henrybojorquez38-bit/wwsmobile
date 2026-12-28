import React, { useState, useRef } from 'react';
import { Film, Heart, PlusSquare, Trash2, Bookmark, SlidersHorizontal } from 'lucide-react';
import { InstavipPost } from './types';
import { useTvCast } from '../shared/useTvCast';
import { TvCastButton, TvCastSyncBar } from '../shared/TvCastControls';

interface ReelsViewProps {
  reels: InstavipPost[];
  mediaUrls: Record<string, string>;
  likedIds: string[];
  savedIds: string[];
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onDelete: (id: string) => void;
  onCreateReel: () => void;
}

const ReelCard: React.FC<{
  reel: InstavipPost;
  url?: string;
  liked: boolean;
  saved: boolean;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onDelete: (id: string) => void;
}> = ({ reel, url, liked, saved, onToggleLike, onToggleSave, onDelete }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [showCastPanel, setShowCastPanel] = useState(false);
  const isVideo = reel.mediaType === 'video' && Boolean(url);
  const cast = useTvCast(videoRef, isVideo ? url : undefined);

  const panelVisible =
    isVideo &&
    (showCastPanel ||
      cast.status === 'connected' ||
      cast.status === 'connecting' ||
      Boolean(cast.errorNotice));

  return (
    <div className="space-y-2">
      <div className="relative rounded-3xl overflow-hidden bg-black border border-white/20 shadow-2xl aspect-[9/14] flex items-center justify-center">
        {url && reel.mediaType === 'video' ? (
          <video
            ref={videoRef}
            src={url}
            controls
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        ) : url ? (
          <img src={url} alt={reel.caption} className="w-full h-full object-cover" />
        ) : null}

        {/* Top TV Cast quick button on video reel */}
        {isVideo && (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            <TvCastButton
              cast={cast}
              compact
              onClickExtra={() => setShowCastPanel(true)}
            />
            <button
              type="button"
              onClick={() => setShowCastPanel((p) => !p)}
              className="p-1.5 rounded-xl bg-black/70 hover:bg-black/90 border border-white/25 text-neutral-200 cursor-pointer"
              title="Mostrar u ocultar controles sincronizados de TV"
              aria-label="Controles de TV"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex items-end justify-between gap-3 pointer-events-none">
          <div className="min-w-0 space-y-1 pointer-events-auto">
            <div className="text-xs font-bold text-white">{reel.authorName || 'Tú'}</div>
            {reel.caption && <p className="text-xs text-neutral-200 line-clamp-2">{reel.caption}</p>}
          </div>

          <div className="flex flex-col items-center gap-3 shrink-0 pointer-events-auto">
            <button
              type="button"
              onClick={() => onToggleLike(reel.id)}
              className="flex flex-col items-center text-white cursor-pointer"
            >
              <Heart className={`w-6 h-6 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span className="text-[10px] font-mono">{reel.likes}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(reel.id)}
              className="text-white cursor-pointer"
            >
              <Bookmark className={`w-5 h-5 ${saved ? 'fill-amber-300 text-amber-300' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(reel.id)}
              className="text-rose-300 hover:text-rose-200 cursor-pointer"
              title="Eliminar reel"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {panelVisible && <TvCastSyncBar cast={cast} hasVideo={true} compact />}
    </div>
  );
};

export const ReelsView: React.FC<ReelsViewProps> = ({
  reels,
  mediaUrls,
  likedIds,
  savedIds,
  onToggleLike,
  onToggleSave,
  onDelete,
  onCreateReel,
}) => {
  if (reels.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-white/10 border border-pink-400/40 flex items-center justify-center text-pink-300">
          <Film className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-white">Aún no tienes reels</h3>
        <p className="text-xs text-neutral-400 max-w-sm">
          Crea tu primer reel usando un video o imagen real desde tu cámara o galería. Se guarda localmente en este dispositivo.
        </p>
        <button
          type="button"
          onClick={onCreateReel}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 text-white font-bold text-xs font-mono flex items-center gap-2 cursor-pointer"
        >
          <PlusSquare className="w-4 h-4" />
          <span>Crear Reel</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6 pb-8">
      {reels.map((reel) => (
        <ReelCard
          key={reel.id}
          reel={reel}
          url={mediaUrls[reel.mediaId]}
          liked={likedIds.includes(reel.id)}
          saved={savedIds.includes(reel.id)}
          onToggleLike={onToggleLike}
          onToggleSave={onToggleSave}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};
