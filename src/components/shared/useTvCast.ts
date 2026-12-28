import { useState, useEffect, useCallback, RefObject } from 'react';

export type TvCastStatus =
  | 'checking'
  | 'available'
  | 'unavailable'
  | 'connecting'
  | 'connected'
  | 'disconnected';

export type TvCastApiMode =
  | 'remote-playback'
  | 'airplay-webkit'
  | 'presentation-api'
  | 'unsupported';

interface VideoElementWithCast extends HTMLVideoElement {
  webkitShowPlaybackTargetPicker?: () => void;
  webkitCurrentPlaybackTargetIsWireless?: boolean;
}

interface WindowWithPresentation extends Window {
  PresentationRequest?: unknown;
}

export interface TvCastController {
  status: TvCastStatus;
  statusLabel: string;
  statusDetail: string;
  errorNotice: string;
  apiMode: TvCastApiMode;
  hasPresentationApi: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  requestCast: () => Promise<void>;
  stopCast: () => Promise<void>;
  togglePlay: () => Promise<void>;
  seekBy: (seconds: number) => void;
  seekTo: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  clearError: () => void;
}

function getStatusLabel(status: TvCastStatus): string {
  switch (status) {
    case 'checking':
      return 'Buscando teles...';
    case 'available':
      return 'Tele lista';
    case 'unavailable':
      return 'No disponible';
    case 'connecting':
      return 'Conectando...';
    case 'connected':
      return 'Transmitiendo a la tele';
    case 'disconnected':
    default:
      return 'Desconectado';
  }
}

export function formatMediaTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function useTvCast(
  videoRef: RefObject<HTMLVideoElement | null>,
  mediaSrc?: string
): TvCastController {
  const [status, setStatus] = useState<TvCastStatus>('disconnected');
  const [statusDetail, setStatusDetail] = useState<string>(
    'Toca Televisión para buscar teles reales en tu red Wi-Fi.'
  );
  const [errorNotice, setErrorNotice] = useState<string>('');
  const [apiMode, setApiMode] = useState<TvCastApiMode>('unsupported');
  const [hasPresentationApi] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return typeof (window as WindowWithPresentation).PresentationRequest === 'function';
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [muted, setMutedState] = useState(false);

  // Sync phone & TV playback state directly from the <video> element
  useEffect(() => {
    const video = videoRef.current as VideoElementWithCast | null;
    if (!video) {
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    video.disableRemotePlayback = false;

    const syncState = () => {
      setIsPlaying(!video.paused && !video.ended);
      setCurrentTime(Number.isFinite(video.currentTime) ? video.currentTime : 0);
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
      setVolumeState(video.volume);
      setMutedState(video.muted);
    };

    syncState();

    video.addEventListener('play', syncState);
    video.addEventListener('pause', syncState);
    video.addEventListener('ended', syncState);
    video.addEventListener('timeupdate', syncState);
    video.addEventListener('loadedmetadata', syncState);
    video.addEventListener('durationchange', syncState);
    video.addEventListener('volumechange', syncState);

    return () => {
      video.removeEventListener('play', syncState);
      video.removeEventListener('pause', syncState);
      video.removeEventListener('ended', syncState);
      video.removeEventListener('timeupdate', syncState);
      video.removeEventListener('loadedmetadata', syncState);
      video.removeEventListener('durationchange', syncState);
      video.removeEventListener('volumechange', syncState);
    };
  }, [videoRef, mediaSrc]);

  // Real Remote Playback API + Safari AirPlay detection & availability watcher
  useEffect(() => {
    const video = videoRef.current as VideoElementWithCast | null;
    if (!video) {
      setStatus(hasPresentationApi ? 'disconnected' : 'unavailable');
      setApiMode(hasPresentationApi ? 'presentation-api' : 'unsupported');
      return;
    }

    let cancelled = false;
    let watchId: number | undefined;
    const remote = video.remote;

    const syncRemoteState = () => {
      if (!remote || cancelled) return;
      if (remote.state === 'connected') {
        setStatus('connected');
        setStatusDetail('Transmitiendo video sincronizado en la tele.');
        setErrorNotice('');
      } else if (remote.state === 'connecting') {
        setStatus('connecting');
        setStatusDetail('Conectando con la tele seleccionada...');
      } else {
        setStatus((prev) => (prev === 'available' || prev === 'unavailable' ? prev : 'disconnected'));
        setStatusDetail('Desconectado de la tele.');
      }
    };

    if (remote) {
      setApiMode('remote-playback');
      setStatus('checking');
      setStatusDetail('Buscando teles compatibles en tu red Wi-Fi...');
      syncRemoteState();

      remote.addEventListener('connecting', syncRemoteState);
      remote.addEventListener('connect', syncRemoteState);
      remote.addEventListener('disconnect', syncRemoteState);

      if (typeof remote.watchAvailability === 'function') {
        remote
          .watchAvailability((available) => {
            if (cancelled) return;
            if (remote.state === 'connected' || remote.state === 'connecting') return;
            if (available) {
              setStatus('available');
              setStatusDetail('Tele detectada en tu red Wi-Fi. Toca Televisión para elegirla.');
            } else {
              setStatus('unavailable');
              setStatusDetail('Sin teles visibles aún. Verifica misma Wi-Fi y tele encendida.');
            }
          })
          .then((id) => {
            if (cancelled) {
              remote.cancelWatchAvailability(id).catch(() => {});
            } else {
              watchId = id;
            }
          })
          .catch(() => {
            if (cancelled) return;
            // Some browsers disable watchAvailability until prompt() is triggered
            if (remote.state === 'disconnected') {
              setStatus('disconnected');
              setStatusDetail('Listo para buscar teles al tocar Televisión.');
            }
          });
      } else {
        setStatus('disconnected');
        setStatusDetail('Listo para abrir el selector real de teles.');
      }

      return () => {
        cancelled = true;
        remote.removeEventListener('connecting', syncRemoteState);
        remote.removeEventListener('connect', syncRemoteState);
        remote.removeEventListener('disconnect', syncRemoteState);
        if (watchId !== undefined && typeof remote.cancelWatchAvailability === 'function') {
          remote.cancelWatchAvailability(watchId).catch(() => {});
        }
      };
    }

    // Safari AirPlay real fallback
    if (typeof video.webkitShowPlaybackTargetPicker === 'function') {
      setApiMode('airplay-webkit');
      const onWirelessChange = () => {
        if (cancelled) return;
        if (video.webkitCurrentPlaybackTargetIsWireless) {
          setStatus('connected');
          setStatusDetail('Transmitiendo por AirPlay a la tele.');
        } else {
          setStatus('disconnected');
          setStatusDetail('Desconectado de AirPlay.');
        }
      };
      onWirelessChange();
      video.addEventListener('webkitcurrentplaybacktargetiswirelesschanged', onWirelessChange);
      return () => {
        cancelled = true;
        video.removeEventListener('webkitcurrentplaybacktargetiswirelesschanged', onWirelessChange);
      };
    }

    // Neither RemotePlayback nor AirPlay available in this browser
    setApiMode(hasPresentationApi ? 'presentation-api' : 'unsupported');
    setStatus('unavailable');
    setStatusDetail('Transmisión directa no disponible en este navegador.');
    return () => {
      cancelled = true;
    };
  }, [videoRef, mediaSrc, hasPresentationApi]);

  const requestCast = useCallback(async () => {
    setErrorNotice('');
    const video = videoRef.current as VideoElementWithCast | null;

    if (!video || !(video.currentSrc || video.src || mediaSrc)) {
      setErrorNotice(
        'Carga o selecciona primero un video real (post/reel de Instavip o archivo de video) para enviarlo a la tele.'
      );
      return;
    }

    video.disableRemotePlayback = false;

    if (video.remote && typeof video.remote.prompt === 'function') {
      const prevStatus = status;
      setStatus('connecting');
      setStatusDetail('Abriendo selector real de teles en tu red Wi-Fi...');
      try {
        await video.remote.prompt();
        if (video.remote.state === 'connected') {
          setStatus('connected');
          setStatusDetail('Transmitiendo video sincronizado en la tele.');
        } else if (video.remote.state === 'connecting') {
          setStatus('connecting');
          setStatusDetail('Conectando con la tele...');
        } else {
          setStatus('disconnected');
          setStatusDetail('Selector cerrado · Desconectado.');
        }
      } catch (err) {
        const name = err instanceof DOMException ? err.name : '';
        const message = err instanceof Error ? err.message : '';

        if (name === 'AbortError' || message.toLowerCase().includes('cancel')) {
          setStatus(prevStatus === 'available' ? 'available' : 'disconnected');
          setStatusDetail('Selección de tele cancelada.');
          return;
        }

        if (name === 'NotFoundError') {
          setStatus('unavailable');
          setStatusDetail('No se encontraron teles disponibles.');
          setErrorNotice(
            'No se encontraron teles compatibles en tu red. Revisa: 1) misma red Wi-Fi en celular y tele, 2) tele encendida y compatible con Cast/Chromecast/AirPlay, 3) navegador Chrome, Edge o Safari.'
          );
          return;
        }

        if (name === 'NotSupportedError' || name === 'InvalidStateError') {
          setStatus('unavailable');
          setStatusDetail('No disponible en este navegador o video.');
          setErrorNotice(
            'El navegador no pudo transmitir este video directamente a la tele (algunos videos locales blob requieren un stream compatible o Chrome/Edge con Cast habilitado sobre HTTPS). Revisa: misma Wi-Fi, tele encendida y navegador compatible.'
          );
          return;
        }

        if (name === 'NotAllowedError') {
          setStatus(prevStatus);
          setErrorNotice(
            'El navegador bloqueó la petición de Cast. Toca el botón de Televisión directamente para autorizarlo.'
          );
          return;
        }

        setStatus('unavailable');
        setStatusDetail('No se pudo conectar a la tele.');
        setErrorNotice(
          message
            ? `No se pudo iniciar Cast: ${message}. Revisa que estés en la misma Wi-Fi y con la tele encendida.`
            : 'No se pudo iniciar Cast. Verifica misma Wi-Fi, tele encendida y navegador compatible.'
        );
      }
      return;
    }

    if (typeof video.webkitShowPlaybackTargetPicker === 'function') {
      try {
        video.webkitShowPlaybackTargetPicker();
      } catch {
        setErrorNotice(
          'No se pudo abrir el selector AirPlay. Revisa que tu tele y dispositivo compartan la misma red Wi-Fi.'
        );
      }
      return;
    }

    setStatus('unavailable');
    setErrorNotice(
      'Este navegador no soporta Remote Playback API para enviar videos a la tele. Revisa usar Chrome o Edge en Android/Escritorio o Safari (AirPlay) sobre HTTPS, en la misma red Wi-Fi y con la tele encendida.'
    );
  }, [videoRef, mediaSrc, status]);

  const stopCast = useCallback(async () => {
    setErrorNotice('');
    const video = videoRef.current as VideoElementWithCast | null;
    if (!video) return;

    if (!video.paused) {
      video.pause();
    }

    if (video.remote && video.remote.state === 'connected') {
      try {
        await video.remote.prompt();
      } catch {
        // User dismissed the Cast sheet
      }
      if (video.remote.state !== 'connected') {
        setStatus('disconnected');
        setStatusDetail('Transmisión detenida.');
      } else {
        setStatusDetail('Pausado. Usa "Detener transmisión" en el selector del navegador si sigue en la tele.');
      }
      return;
    }

    if (typeof video.webkitShowPlaybackTargetPicker === 'function' && video.webkitCurrentPlaybackTargetIsWireless) {
      video.webkitShowPlaybackTargetPicker();
      return;
    }

    setStatus('disconnected');
    setStatusDetail('Reproducción detenida.');
  }, [videoRef]);

  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (video.paused || video.ended) {
        await video.play();
      } else {
        video.pause();
      }
    } catch {
      setErrorNotice('No se pudo iniciar la reproducción del video en este navegador.');
    }
  }, [videoRef]);

  const seekBy = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      const maxDur = Number.isFinite(video.duration) ? video.duration : Number.MAX_SAFE_INTEGER;
      video.currentTime = Math.max(0, Math.min(maxDur, video.currentTime + seconds));
    },
    [videoRef]
  );

  const seekTo = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      const maxDur = Number.isFinite(video.duration) ? video.duration : seconds;
      video.currentTime = Math.max(0, Math.min(maxDur, seconds));
    },
    [videoRef]
  );

  const setVolume = useCallback(
    (value: number) => {
      const video = videoRef.current;
      if (!video) return;
      const clamped = Math.max(0, Math.min(1, value));
      video.volume = clamped;
      if (clamped > 0 && video.muted) {
        video.muted = false;
      }
    },
    [videoRef]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
  }, [videoRef]);

  const clearError = useCallback(() => setErrorNotice(''), []);

  return {
    status,
    statusLabel: getStatusLabel(status),
    statusDetail,
    errorNotice,
    apiMode,
    hasPresentationApi,
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    requestCast,
    stopCast,
    togglePlay,
    seekBy,
    seekTo,
    setVolume,
    toggleMute,
    clearError,
  };
}
