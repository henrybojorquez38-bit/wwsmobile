import React from 'react';
import {
  Tv,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Square,
  AlertTriangle,
  Wifi,
} from 'lucide-react';
import { TvCastController, formatMediaTime } from './useTvCast';

interface TvCastButtonProps {
  cast: TvCastController;
  compact?: boolean;
  label?: string;
  onClickExtra?: () => void;
  className?: string;
}

export const TvCastButton: React.FC<TvCastButtonProps> = ({
  cast,
  compact = false,
  label = 'Televisión',
  onClickExtra,
  className = '',
}) => {
  const isConnected = cast.status === 'connected';
  const isConnecting = cast.status === 'connecting' || cast.status === 'checking';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClickExtra?.();
        void cast.requestCast();
      }}
      title={`${label} · ${cast.statusLabel}`}
      aria-label={`${label} (${cast.statusLabel})`}
      className={`rounded-xl font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
        compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
      } ${
        isConnected
          ? 'bg-gradient-to-r from-[#00ff66] via-sky-400 to-pink-500 text-black border-white/80 shadow-[0_0_16px_rgba(0,255,102,0.45)]'
          : isConnecting
          ? 'bg-gradient-to-r from-emerald-950/90 via-sky-950/90 to-pink-950/90 text-sky-200 border-sky-400/70 animate-pulse'
          : 'bg-gradient-to-r from-[#00ff66]/20 via-sky-500/25 to-pink-500/25 hover:from-[#00ff66]/35 hover:via-sky-500/35 hover:to-pink-500/40 text-white border-pink-400/55 shadow-[0_0_12px_rgba(236,72,153,0.22)]'
      } ${className}`}
    >
      <Tv className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      <span>{isConnected ? 'En tele' : isConnecting ? 'Buscando...' : label}</span>
    </button>
  );
};

interface TvCastSyncBarProps {
  cast: TvCastController;
  hasVideo: boolean;
  compact?: boolean;
}

export const TvCastSyncBar: React.FC<TvCastSyncBarProps> = ({
  cast,
  hasVideo,
  compact = false,
}) => {
  const statusColorClass =
    cast.status === 'connected'
      ? 'bg-[#00ff66]/15 border-[#00ff66]/55 text-[#00ff66]'
      : cast.status === 'connecting' || cast.status === 'checking'
      ? 'bg-sky-500/15 border-sky-400/55 text-sky-200'
      : cast.status === 'available'
      ? 'bg-emerald-500/15 border-sky-400/45 text-emerald-200'
      : cast.status === 'unavailable'
      ? 'bg-amber-950/60 border-amber-500/45 text-amber-200'
      : 'bg-black/60 border-pink-500/35 text-pink-200';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`rounded-2xl border border-sky-400/35 bg-neutral-950/90 backdrop-blur-xl ${
        compact ? 'p-2.5 space-y-2' : 'p-3.5 space-y-3'
      }`}
    >
      {/* Status row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border inline-flex items-center gap-1.5 ${statusColorClass}`}
          >
            <Tv className="w-3 h-3 shrink-0" />
            <span>{cast.statusLabel}</span>
          </span>
          <span className="text-[11px] font-mono text-neutral-300 truncate">
            {cast.statusDetail}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <TvCastButton cast={cast} compact label={cast.status === 'connected' ? 'Cambiar tele' : 'Televisión'} />
          {cast.status === 'connected' && (
            <button
              type="button"
              onClick={() => void cast.stopCast()}
              className="px-2.5 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              title="Detener transmisión"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Detener</span>
            </button>
          )}
        </div>
      </div>

      {/* Synced playback controls (real <video> controls synced between phone & TV) */}
      {hasVideo && (
        <div className="space-y-2 pt-1 border-t border-white/10">
          {/* Timeline scrubber */}
          <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-300">
            <span className="w-9 text-right shrink-0">{formatMediaTime(cast.currentTime)}</span>
            <input
              type="range"
              min={0}
              max={cast.duration > 0 ? cast.duration : 1}
              step={0.25}
              value={Math.min(cast.currentTime, cast.duration || 1)}
              onChange={(e) => cast.seekTo(Number(e.target.value))}
              aria-label="Posición del video"
              className="flex-1 accent-pink-400 cursor-pointer h-1.5"
            />
            <span className="w-9 shrink-0">{formatMediaTime(cast.duration)}</span>
          </div>

          {/* Transport + Volume */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => cast.seekBy(-10)}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono text-sky-200 flex items-center gap-1 cursor-pointer"
                title="Retroceder 10 segundos"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>-10s</span>
              </button>

              <button
                type="button"
                onClick={() => void cast.togglePlay()}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#00ff66] via-sky-400 to-pink-500 text-black font-mono font-bold text-xs flex items-center gap-1 cursor-pointer"
                title={cast.isPlaying ? 'Pausar' : 'Reproducir'}
              >
                {cast.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{cast.isPlaying ? 'Pausar' : 'Reproducir'}</span>
              </button>

              <button
                type="button"
                onClick={() => cast.seekBy(10)}
                className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono text-sky-200 flex items-center gap-1 cursor-pointer"
                title="Adelantar 10 segundos"
              >
                <span>+10s</span>
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cast.toggleMute}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-200 cursor-pointer"
                title={cast.muted ? 'Activar sonido' : 'Silenciar'}
                aria-label={cast.muted ? 'Activar sonido' : 'Silenciar'}
              >
                {cast.muted || cast.volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#00ff66]" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={cast.muted ? 0 : cast.volume}
                onChange={(e) => cast.setVolume(Number(e.target.value))}
                aria-label="Volumen"
                className="w-20 accent-[#00ff66] cursor-pointer h-1.5"
              />
            </div>
          </div>
        </div>
      )}

      {/* Honest Error / Compatibility Notice */}
      {cast.errorNotice && (
        <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/45 text-[11px] text-amber-100 flex items-start gap-2 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p>{cast.errorNotice}</p>
            <p className="text-[10px] font-mono text-amber-200/85 flex items-center gap-1">
              <Wifi className="w-3 h-3 shrink-0" />
              <span>Verifica: misma Wi-Fi · tele encendida · navegador Chrome, Edge o Safari.</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
