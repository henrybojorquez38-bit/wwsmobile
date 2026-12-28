import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { InstavipStory } from './types';
import { useTvCast } from '../shared/useTvCast';
import { TvCastButton, TvCastSyncBar } from '../shared/TvCastControls';

interface StoriesBarProps {
  stories: InstavipStory[];
  mediaUrls: Record<string, string>;
  avatarUrl?: string;
  onAddStory: () => void;
  onDeleteStory: (storyId: string) => void;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({
  stories,
  mediaUrls,
  avatarUrl,
  onAddStory,
  onDeleteStory,
}) => {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [showCastBar, setShowCastBar] = useState(false);
  const storyVideoRef = useRef<HTMLVideoElement | null>(null);

  const activeStory = viewerIndex !== null ? stories[viewerIndex] : null;
  const activeMediaUrl = activeStory ? mediaUrls[activeStory.mediaId] : undefined;
  const isVideoStory = Boolean(activeStory && activeStory.mediaType === 'video' && activeMediaUrl);
  const cast = useTvCast(storyVideoRef, isVideoStory ? activeMediaUrl : undefined);

  useEffect(() => {
    if (viewerIndex === null) return;
    if (viewerIndex >= stories.length) {
      setViewerIndex(null);
      return;
    }
    if (isVideoStory && (cast.status === 'connected' || cast.status === 'connecting')) {
      return;
    }
    const timer = setTimeout(() => {
      if (viewerIndex < stories.length - 1) {
        setViewerIndex(viewerIndex + 1);
      } else {
        setViewerIndex(null);
      }
    }, 6500);
    return () => clearTimeout(timer);
  }, [viewerIndex, stories.length, isVideoStory, cast.status]);

  return (
    <>
      <div className="flex items-center gap-3 overflow-x-auto pb-2 px-1 scrollbar-thin">
        {/* Always visible "Tu historia" add button */}
        <button
          type="button"
          onClick={onAddStory}
          className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
        >
          <div className="relative w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-emerald-400 via-pink-500 to-amber-400">
            <div className="w-full h-full rounded-full overflow-hidden bg-neutral-950 flex items-center justify-center">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Tu historia" className="w-full h-full object-cover" />
              ) : (
                <Plus className="w-6 h-6 text-pink-300 group-hover:scale-110 transition-transform" />
              )}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-gradient-to-tr from-pink-500 to-amber-400 border-2 border-neutral-950 flex items-center justify-center text-white">
              <Plus className="w-3.5 h-3.5" />
            </span>
          </div>
          <span className="text-[11px] text-neutral-200 max-w-[72px] truncate">Tu historia</span>
        </button>

        {/* Real user-created stories */}
        {stories.map((story, idx) => {
          const url = mediaUrls[story.mediaId];
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => setViewerIndex(idx)}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
            >
              <div className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-amber-400 via-pink-500 to-violet-500 shadow-[0_0_12px_rgba(236,72,153,0.35)]">
                <div className="w-full h-full rounded-full overflow-hidden bg-neutral-950">
                  {url && story.mediaType === 'image' ? (
                    <img src={url} alt={story.caption} className="w-full h-full object-cover" />
                  ) : url && story.mediaType === 'video' ? (
                    <video src={url} className="w-full h-full object-cover" muted />
                  ) : (
                    <div className="w-full h-full bg-neutral-900" />
                  )}
                </div>
              </div>
              <span className="text-[11px] text-neutral-300 max-w-[72px] truncate">
                {story.caption || story.authorName || 'Historia'}
              </span>
            </button>
          );
        })}

        {stories.length === 0 && (
          <div className="text-[11px] font-mono text-neutral-400 pl-2">
            Aún no hay historias. Toca <strong className="text-pink-300">Tu historia</strong> para subir la primera.
          </div>
        )}
      </div>

      {/* Full-Screen Story Viewer */}
      {activeStory && viewerIndex !== null && (
        <div className="fixed inset-0 z-[80] bg-black/97 flex items-center justify-center">
          {/* Progress bars */}
          <div className="absolute top-3 inset-x-4 flex gap-1.5 z-20">
            {stories.map((s, idx) => (
              <div key={s.id} className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r from-amber-400 via-pink-500 to-violet-500 ${
                    idx <= viewerIndex ? 'w-full' : 'w-0'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Top Bar */}
          <div className="absolute top-6 inset-x-4 flex items-center justify-between z-20">
            <div className="text-xs font-mono text-white">
              <div className="font-bold">{activeStory.authorName || 'Tu cuenta'}</div>
              <div className="text-[10px] text-neutral-300">{activeStory.createdAt}</div>
            </div>
            <div className="flex items-center gap-2">
              {isVideoStory && (
                <TvCastButton
                  cast={cast}
                  compact
                  onClickExtra={() => setShowCastBar(true)}
                />
              )}
              <button
                type="button"
                onClick={() => {
                  onDeleteStory(activeStory.id);
                  setViewerIndex(null);
                }}
                className="p-2 rounded-full bg-black/60 hover:bg-rose-950/80 border border-white/20 text-rose-300 cursor-pointer"
                title="Eliminar historia"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCastBar(false);
                  setViewerIndex(null);
                }}
                className="p-2 rounded-full bg-black/60 hover:bg-black border border-white/20 text-white cursor-pointer"
                title="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Story Media */}
          <div className="w-full h-full max-w-md flex flex-col items-center justify-center relative px-3 gap-3">
            {mediaUrls[activeStory.mediaId] && activeStory.mediaType === 'video' ? (
              <video
                ref={storyVideoRef}
                src={mediaUrls[activeStory.mediaId]}
                controls
                autoPlay
                playsInline
                className="max-h-[68vh] w-full rounded-2xl object-contain"
              />
            ) : mediaUrls[activeStory.mediaId] ? (
              <img
                src={mediaUrls[activeStory.mediaId]}
                alt={activeStory.caption}
                className="max-h-[82vh] w-full rounded-2xl object-contain"
              />
            ) : (
              <div className="text-xs text-neutral-400 font-mono">Cargando historia...</div>
            )}

            {isVideoStory &&
              (showCastBar ||
                cast.status === 'connected' ||
                cast.status === 'connecting' ||
                Boolean(cast.errorNotice)) && (
                <div className="w-full">
                  <TvCastSyncBar cast={cast} hasVideo={true} compact />
                </div>
              )}

            {activeStory.caption && (
              <div className="px-4 py-2 rounded-2xl bg-black/70 border border-white/20 text-sm text-white text-center max-w-full">
                {activeStory.caption}
              </div>
            )}
          </div>

          {/* Prev/Next Controls */}
          {viewerIndex > 0 && (
            <button
              type="button"
              onClick={() => setViewerIndex(viewerIndex - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 border border-white/25 text-white cursor-pointer"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {viewerIndex < stories.length - 1 && (
            <button
              type="button"
              onClick={() => setViewerIndex(viewerIndex + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 border border-white/25 text-white cursor-pointer"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      )}
    </>
  );
};
