import React, { useState, useEffect, useRef } from 'react';
import { Tv, Upload, Film, RefreshCw } from 'lucide-react';
import { INSTAVIP_KEYS, getMediaBlob, loadJson } from '../instavip/storage';
import { InstavipPost, InstavipStory } from '../instavip/types';
import { TvCastController } from './useTvCast';
import { TvCastButton, TvCastSyncBar } from './TvCastControls';

export interface CastableVideoItem {
  id: string;
  title: string;
  sourceLabel: string;
  mediaId?: string;
  objectUrl?: string;
}

interface VaultTvCastPanelProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cast: TvCastController;
  selectedVideoUrl: string;
  onChangeVideoUrl: (url: string, title: string) => void;
}

export const VaultTvCastPanel: React.FC<VaultTvCastPanelProps> = ({
  videoRef,
  cast,
  selectedVideoUrl,
  onChangeVideoUrl,
}) => {
  const [savedVideos, setSavedVideos] = useState<CastableVideoItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [loadingList, setLoadingList] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createdUrlsRef = useRef<string[]>([]);

  const loadSavedAppVideos = async () => {
    setLoadingList(true);
    try {
      const posts = loadJson<InstavipPost[]>(INSTAVIP_KEYS.posts, []);
      const stories = loadJson<InstavipStory[]>(INSTAVIP_KEYS.stories, []);

      const items: CastableVideoItem[] = [];
      for (const p of posts) {
        if (p.mediaType === 'video') {
          items.push({
            id: p.id,
            title: p.caption || (p.kind === 'reel' ? 'Reel de Instavip' : 'Video de Instavip'),
            sourceLabel: p.kind === 'reel' ? 'Instavip Reel' : 'Instavip Post',
            mediaId: p.mediaId,
          });
        }
      }
      for (const s of stories) {
        if (s.mediaType === 'video') {
          items.push({
            id: s.id,
            title: s.caption || 'Historia con video',
            sourceLabel: 'Instavip Historia',
            mediaId: s.mediaId,
          });
        }
      }

      setSavedVideos(items);

      // Auto-select first saved video if nothing is loaded yet
      if (!selectedVideoUrl && items.length > 0 && items[0].mediaId) {
        const blob = await getMediaBlob(items[0].mediaId);
        if (blob) {
          const url = URL.createObjectURL(blob);
          createdUrlsRef.current.push(url);
          setActiveId(items[0].id);
          onChangeVideoUrl(url, items[0].title);
        }
      }
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void loadSavedAppVideos();
    return () => {
      createdUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectSaved = async (item: CastableVideoItem) => {
    if (!item.mediaId) return;
    const blob = await getMediaBlob(item.mediaId);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    createdUrlsRef.current.push(url);
    setActiveId(item.id);
    onChangeVideoUrl(url, item.title);
  };

  const handlePickLocalVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    createdUrlsRef.current.push(url);
    const localItem: CastableVideoItem = {
      id: `local-${Date.now()}`,
      title: file.name,
      sourceLabel: 'Archivo local',
      objectUrl: url,
    };
    setSavedVideos((prev) => [localItem, ...prev.filter((i) => !i.id.startsWith('local-'))]);
    setActiveId(localItem.id);
    onChangeVideoUrl(url, file.name);
    e.target.value = '';
  };

  return (
    <div className="rounded-2xl border border-pink-400/40 bg-neutral-950/90 p-5 space-y-4 shadow-[0_0_24px_rgba(236,72,153,0.12)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold font-mono text-white flex items-center gap-2">
            <Tv className="w-4 h-4 text-pink-400" />
            <span>Televisión · Cast de Videos a la Tele</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Envía y sincroniza videos reales de Instavip o de tu dispositivo hacia una tele en tu misma red Wi-Fi.
          </p>
        </div>

        <TvCastButton cast={cast} label="Televisión" />
      </div>

      {/* Video selector bar */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handlePickLocalVideo}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-pink-400/40 text-xs font-mono text-pink-200 flex items-center gap-1.5 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Elegir video real</span>
        </button>

        <button
          type="button"
          onClick={() => void loadSavedAppVideos()}
          disabled={loadingList}
          className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-sky-400/35 text-xs font-mono text-sky-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
          <span>Actualizar videos de Instavip</span>
        </button>
      </div>

      {savedVideos.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {savedVideos.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.objectUrl) {
                    setActiveId(item.id);
                    onChangeVideoUrl(item.objectUrl, item.title);
                  } else {
                    void handleSelectSaved(item);
                  }
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-mono border flex items-center gap-1.5 cursor-pointer max-w-full ${
                  active
                    ? 'bg-gradient-to-r from-[#00ff66]/20 via-sky-500/20 to-pink-500/25 border-pink-300 text-white font-bold'
                    : 'bg-black/55 border-neutral-800 text-neutral-300 hover:border-sky-400/45'
                }`}
              >
                <Film className="w-3 h-3 text-pink-300 shrink-0" />
                <span className="truncate max-w-[180px]">{item.title}</span>
                <span className="text-[9px] text-sky-300 shrink-0">· {item.sourceLabel}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-black/55 border border-neutral-800 text-[11px] font-mono text-neutral-400">
          Aún no tienes videos guardados en Instavip. Elige un video real de tu dispositivo o crea un reel/post en Instavip para transmitirlo.
        </div>
      )}

      {/* Real Video Element for Remote Playback API */}
      {selectedVideoUrl && (
        <div className="rounded-xl overflow-hidden bg-black border border-white/15">
          <video
            ref={videoRef}
            src={selectedVideoUrl}
            controls
            playsInline
            className="w-full max-h-56 object-contain"
          />
        </div>
      )}

      {/* Real Synced Playback Controls & Honest Status */}
      <TvCastSyncBar cast={cast} hasVideo={Boolean(selectedVideoUrl)} />
    </div>
  );
};
