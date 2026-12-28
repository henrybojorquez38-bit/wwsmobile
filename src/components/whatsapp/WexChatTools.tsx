import React, { useEffect, useRef, useState } from 'react';
import {
  Smile,
  Film,
  Pencil,
  Sparkles,
  Sticker,
  Upload,
  Send,
  X,
  Check,
  RefreshCw,
  Trash2,
  Users,
  Phone,
  Video,
  ExternalLink,
  Clock,
  Palette,
  FolderOpen,
  Download,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { ChatContact, ChatMessage } from '../../types';
import { saveWexMediaBlob, useWexMediaUrl } from '../../utils/wexMediaStorage';

const WexResolvedImg: React.FC<{ src: string; alt: string; className?: string }> = ({
  src,
  alt,
  className,
}) => {
  const resolved = useWexMediaUrl(src);
  if (!resolved) {
    return <div className={`bg-neutral-900 animate-pulse ${className || ''}`} />;
  }
  return <img src={resolved} alt={alt} className={className} />;
};

const WexMediaGalleryRow: React.FC<{ msg: ChatMessage }> = ({ msg }) => {
  const rawHref =
    msg.fileAttachment?.dataUrl ||
    msg.imageUrl ||
    msg.videoUrl ||
    msg.gifUrl ||
    msg.stickerUrl ||
    msg.audioUrl;
  const resolvedHref = useWexMediaUrl(rawHref);
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-2.5 flex items-center justify-between gap-2 text-xs">
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-white truncate">
          {msg.fileAttachment?.name ||
            (msg.videoUrl
              ? 'Video adjunto'
              : msg.stickerUrl
                ? 'Sticker'
                : msg.gifUrl
                  ? 'GIF'
                  : msg.audioUrl
                    ? `Audio (${msg.audioDuration || '0:00'})`
                    : 'Imagen')}
        </div>
        <div className="text-[11px] text-neutral-400 font-mono">{msg.timestamp}</div>
      </div>
      {resolvedHref && (
        <a
          href={resolvedHref}
          download={msg.fileAttachment?.name || `wesxapp-media-${msg.id}`}
          className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-emerald-300 flex items-center gap-1 shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Guardar</span>
        </a>
      )}
    </div>
  );
};

export type ChatBgStyleId = 'transparent' | 'neon-forest' | 'deep-emerald' | 'cyber-blue' | 'solaris-dark';

export const CHAT_BG_STYLES: Array<{
  id: ChatBgStyleId;
  label: string;
  description: string;
  overlayClass: string;
  swatchClass: string;
}> = [
  {
    id: 'transparent',
    label: 'Original plataforma',
    description: 'Integrado directo sobre el fondo Matrix animado',
    overlayClass: '',
    swatchClass: 'bg-gradient-to-br from-black via-emerald-950/60 to-[#00ff66]/20',
  },
  {
    id: 'neon-forest',
    label: 'Bosque neón',
    description: 'Velo verde esmeralda translúcido sobre el fondo',
    overlayClass: 'bg-gradient-to-b from-emerald-950/45 via-black/25 to-emerald-950/50',
    swatchClass: 'bg-gradient-to-br from-emerald-900 to-black',
  },
  {
    id: 'deep-emerald',
    label: 'Esmeralda nocturno',
    description: 'Mayor contraste suave para lectura prolongada',
    overlayClass: 'bg-black/55',
    swatchClass: 'bg-neutral-950',
  },
  {
    id: 'cyber-blue',
    label: 'Ciber azul LDtel',
    description: 'Tinte azul eléctrico sutil estilo LDtel',
    overlayClass: 'bg-gradient-to-b from-sky-950/45 via-black/25 to-blue-950/45',
    swatchClass: 'bg-gradient-to-br from-sky-900 to-slate-950',
  },
  {
    id: 'solaris-dark',
    label: 'Solaris dorado',
    description: 'Destello cálido dorado y violeta sobre Matrix',
    overlayClass: 'bg-gradient-to-b from-amber-950/35 via-black/25 to-violet-950/40',
    swatchClass: 'bg-gradient-to-br from-amber-800/80 via-purple-950 to-black',
  },
];

export type DisappearingOption = 0 | 86400 | 604800 | 7776000;

export const DISAPPEARING_OPTIONS: Array<{ seconds: DisappearingOption; label: string }> = [
  { seconds: 0, label: 'Desactivado' },
  { seconds: 86400, label: '24 horas' },
  { seconds: 604800, label: '7 días' },
  { seconds: 7776000, label: '90 días' },
];

const EMOJI_LIST = [
  '😀', '😂', '🥹', '😍', '🤩', '😎', '🥳', '🤔',
  '🫡', '🙏', '👍', '👏', '🔥', '✨', '💚', '💙',
  '🚀', '⚡', '🎯', '✅', '🎉', '🙌', '💬', '🎧',
  '📸', '🎬', '📍', '🔒', '🌟', '💡', '🤝', '✌️',
];

const GAMETA_STYLES = ['Natural', 'Amable', 'Formal', 'Directo', 'Creativo'] as const;

const SAVED_STICKERS_KEY = 'wex_custom_stickers_v1';
const SAVED_GIFS_KEY = 'wex_saved_gifs_v1';

interface SavedItem {
  id: string;
  url: string;
  label: string;
}

function loadSavedList(key: string): SavedItem[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedList(key: string, items: SavedItem[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items.slice(0, 24)));
  } catch {
    // Ignore storage quota overflow
  }
}

async function renderSquareStickerDataUrl(file: File, caption: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Formato inválido'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen no compatible'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas no disponible'));
          return;
        }

        // Rounded sticker clipping
        const pad = 8;
        const inner = size - pad * 2;
        const radius = 44;
        ctx.clearRect(0, 0, size, size);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pad + radius, pad);
        ctx.lineTo(pad + inner - radius, pad);
        ctx.quadraticCurveTo(pad + inner, pad, pad + inner, pad + radius);
        ctx.lineTo(pad + inner, pad + inner - radius);
        ctx.quadraticCurveTo(pad + inner, pad + inner, pad + inner - radius, pad + inner);
        ctx.lineTo(pad + radius, pad + inner);
        ctx.quadraticCurveTo(pad, pad + inner, pad, pad + inner - radius);
        ctx.lineTo(pad, pad + radius);
        ctx.quadraticCurveTo(pad, pad, pad + radius, pad);
        ctx.closePath();
        ctx.clip();

        // Center crop fill
        const scale = Math.max(inner / img.width, inner / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const dx = pad + (inner - w) / 2;
        const dy = pad + (inner - h) / 2;
        ctx.drawImage(img, dx, dy, w, h);

        if (caption.trim()) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
          ctx.fillRect(pad, pad + inner - 44, inner, 44);
          ctx.font = 'bold 20px sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(caption.trim().slice(0, 20), size / 2, pad + inner - 22);
        }
        ctx.restore();

        // Subtle crisp sticker white/neon border
        ctx.strokeStyle = '#00ff66';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(pad, pad, inner, inner, radius);
        ctx.stroke();

        resolve(canvas.toDataURL('image/png'));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

interface EmoticonAndToolsTrayProps {
  isOpen: boolean;
  contactName: string;
  currentDraft: string;
  onClose: () => void;
  onInsertEmoji: (emoji: string) => void;
  onSendGif: (gifUrl: string, label?: string) => void;
  onSendSticker: (stickerUrl: string) => void;
  onApplyGametaDraft: (text: string) => void;
}

export const EmoticonAndToolsTray: React.FC<EmoticonAndToolsTrayProps> = ({
  isOpen,
  contactName,
  currentDraft,
  onClose,
  onInsertEmoji,
  onSendGif,
  onSendSticker,
  onApplyGametaDraft,
}) => {
  const [activeTool, setActiveTool] = useState<'emoji' | 'gif' | 'gameta' | 'sticker'>('emoji');

  // GIF state
  const [savedGifs, setSavedGifs] = useState<SavedItem[]>(() => loadSavedList(SAVED_GIFS_KEY));
  const [gifUrlInput, setGifUrlInput] = useState('');
  const [gifError, setGifError] = useState<string | null>(null);
  const gifFileRef = useRef<HTMLInputElement | null>(null);

  // GAMETA GIA rewrite state
  const [gametaDraft, setGametaDraft] = useState('');
  const [gametaStyle, setGametaStyle] = useState<(typeof GAMETA_STYLES)[number]>('Natural');
  const [gametaLoading, setGametaLoading] = useState(false);
  const [gametaSuggestion, setGametaSuggestion] = useState('');
  const [gametaError, setGametaError] = useState<string | null>(null);
  const gametaAbortRef = useRef<AbortController | null>(null);

  // Sticker creator state
  const [savedStickers, setSavedStickers] = useState<SavedItem[]>(() =>
    loadSavedList(SAVED_STICKERS_KEY)
  );
  const [stickerCaption, setStickerCaption] = useState('');
  const [stickerPreview, setStickerPreview] = useState('');
  const [stickerError, setStickerError] = useState<string | null>(null);
  const stickerFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && currentDraft.trim() && !gametaDraft.trim()) {
      setGametaDraft(currentDraft);
    }
  }, [isOpen, currentDraft, gametaDraft]);

  useEffect(() => {
    return () => {
      gametaAbortRef.current?.abort();
    };
  }, []);

  if (!isOpen) return null;

  const handleGifFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setGifError(null);
    if (!file) return;
    try {
      const storedUrl = await saveWexMediaBlob(file, 'gif');
      const entry: SavedItem = {
        id: `gif-${Date.now()}`,
        url: storedUrl,
        label: file.name || 'GIF',
      };
      const updated = [entry, ...savedGifs].slice(0, 16);
      setSavedGifs(updated);
      persistSavedList(SAVED_GIFS_KEY, updated);
      onSendGif(storedUrl, file.name);
      onClose();
    } catch {
      setGifError('No se pudo extraer el archivo GIF seleccionado.');
    }
  };

  const handleSendGifUrl = () => {
    setGifError(null);
    const trimmed = gifUrlInput.trim();
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setGifError('Ingresa una URL válida de GIF (http:// o https://) o sube un archivo GIF.');
      return;
    }
    const entry: SavedItem = { id: `gif-${Date.now()}`, url: trimmed, label: 'GIF URL' };
    const updated = [entry, ...savedGifs].slice(0, 16);
    setSavedGifs(updated);
    persistSavedList(SAVED_GIFS_KEY, updated);
    setGifUrlInput('');
    onSendGif(trimmed);
    onClose();
  };

  const handleTryGametaGia = async () => {
    const sourceText = gametaDraft.trim() || currentDraft.trim();
    if (!sourceText) {
      setGametaError(
        'Escribe primero una idea o borrador para que GAMETA GIA cree tu sugerencia privada.'
      );
      return;
    }

    gametaAbortRef.current?.abort();
    const controller = new AbortController();
    gametaAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 22000);

    setGametaLoading(true);
    setGametaError(null);

    try {
      const res = await fetch('/api/gia/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          draft: sourceText,
          style: gametaStyle,
          contactName,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGametaError(data?.error || 'No se pudo obtener la sugerencia de GAMETA GIA.');
        return;
      }
      setGametaSuggestion(String(data?.suggestion || '').trim());
    } catch (err: any) {
      setGametaError(
        err?.name === 'AbortError'
          ? 'GAMETA GIA tardó demasiado (límite de 22 s). Inténtalo de nuevo.'
          : 'Error de conexión al consultar GAMETA GIA.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setGametaLoading(false);
    }
  };

  const handleStickerImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setStickerError(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStickerError('Selecciona una imagen válida para crear tu sticker.');
      return;
    }
    try {
      const dataUrl = await renderSquareStickerDataUrl(file, stickerCaption);
      setStickerPreview(dataUrl);
    } catch {
      setStickerError('No se pudo generar el sticker con esta imagen.');
    }
  };

  const handleSaveAndSendSticker = (sendNow: boolean) => {
    if (!stickerPreview) return;
    const entry: SavedItem = {
      id: `stk-${Date.now()}`,
      url: stickerPreview,
      label: stickerCaption.trim() || 'Sticker',
    };
    const updated = [entry, ...savedStickers].slice(0, 20);
    setSavedStickers(updated);
    persistSavedList(SAVED_STICKERS_KEY, updated);
    if (sendNow) {
      onSendSticker(stickerPreview);
      onClose();
    }
    setStickerPreview('');
    setStickerCaption('');
  };

  return (
    <div className="mx-2 sm:mx-4 mb-2 rounded-2xl border border-emerald-500/40 bg-black/85 backdrop-blur-xl p-3.5 shadow-2xl space-y-3">
      {/* Header + 4 main buttons */}
      <div className="flex items-center justify-between gap-2">
        <div className="grid grid-cols-4 gap-1.5 flex-1">
          <button
            type="button"
            onClick={() => setActiveTool('emoji')}
            className={`min-h-[38px] px-2 py-1.5 rounded-xl font-mono text-[11px] flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
              activeTool === 'emoji'
                ? 'bg-[#00ff66] text-black font-bold border-emerald-200'
                : 'bg-neutral-900/90 text-neutral-200 border-neutral-800 hover:border-emerald-500/45'
            }`}
          >
            <Smile className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Emoji</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('gif')}
            className={`min-h-[38px] px-2 py-1.5 rounded-xl font-mono text-[11px] flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
              activeTool === 'gif'
                ? 'bg-[#00ff66] text-black font-bold border-emerald-200'
                : 'bg-neutral-900/90 text-neutral-200 border-neutral-800 hover:border-emerald-500/45'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">GIF</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('gameta')}
            className={`min-h-[38px] px-2 py-1.5 rounded-xl font-mono text-[11px] flex items-center justify-center gap-1 cursor-pointer border transition-all ${
              activeTool === 'gameta'
                ? 'bg-gradient-to-r from-[#00ff66] via-sky-400 to-amber-300 text-black font-bold border-amber-200'
                : 'bg-neutral-900/90 text-amber-200 border-amber-400/35 hover:border-amber-300'
            }`}
            title="Ayuda para escribir con GAMETA GIA"
          >
            <Pencil className="w-3 h-3 shrink-0" />
            <Sparkles className="w-3 h-3 shrink-0" />
            <span className="truncate">GAMETA GIA</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('sticker')}
            className={`min-h-[38px] px-2 py-1.5 rounded-xl font-mono text-[11px] flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
              activeTool === 'sticker'
                ? 'bg-[#00ff66] text-black font-bold border-emerald-200'
                : 'bg-neutral-900/90 text-neutral-200 border-neutral-800 hover:border-emerald-500/45'
            }`}
          >
            <Sticker className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Stickers</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer shrink-0"
          aria-label="Cerrar panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tool 1: Emoji */}
      {activeTool === 'emoji' && (
        <div className="grid grid-cols-8 gap-1.5 pt-1">
          {EMOJI_LIST.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => onInsertEmoji(em)}
              className="h-10 rounded-xl bg-neutral-900/80 hover:bg-emerald-500/20 border border-neutral-800 hover:border-[#00ff66]/50 text-lg flex items-center justify-center cursor-pointer transition-colors"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      {/* Tool 2: GIF */}
      {activeTool === 'gif' && (
        <div className="space-y-3 pt-1">
          <input
            ref={gifFileRef}
            type="file"
            accept="image/gif,.gif"
            onChange={(e) => void handleGifFileSelected(e)}
            className="hidden"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => gifFileRef.current?.click()}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Subir GIF del dispositivo</span>
            </button>

            <div className="flex-1 min-w-[200px] flex items-center gap-1.5">
              <input
                type="url"
                value={gifUrlInput}
                onChange={(e) => setGifUrlInput(e.target.value)}
                placeholder="O pega URL real de un GIF..."
                className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:border-[#00ff66] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSendGifUrl}
                className="min-h-[38px] px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-emerald-300 font-mono text-xs cursor-pointer"
              >
                Enviar
              </button>
            </div>
          </div>

          {gifError && (
            <div className="text-xs text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{gifError}</span>
            </div>
          )}

          {savedGifs.length === 0 ? (
            <p className="text-xs text-neutral-400 text-center py-3">
              Aún no tienes GIFs guardados. Sube un archivo GIF de tu dispositivo para enviarlo.
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto">
              {savedGifs.map((g) => (
                <div key={g.id} className="relative group rounded-xl overflow-hidden border border-neutral-800 bg-neutral-900">
                  <button
                    type="button"
                    onClick={() => {
                      onSendGif(g.url, g.label);
                      onClose();
                    }}
                    className="w-full h-20 cursor-pointer block"
                    title="Enviar GIF"
                  >
                    <WexResolvedImg src={g.url} alt={g.label} className="w-full h-full object-cover" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = savedGifs.filter((item) => item.id !== g.id);
                      setSavedGifs(next);
                      persistSavedList(SAVED_GIFS_KEY, next);
                    }}
                    className="absolute top-1 right-1 p-1 rounded-md bg-black/75 text-neutral-300 hover:text-rose-300 cursor-pointer"
                    aria-label="Eliminar GIF"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tool 3: Ayuda para escribir con GAMETA GIA (solo tú puedes ver) */}
      {activeTool === 'gameta' && (
        <div className="space-y-3 pt-1">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/45 flex items-center justify-center text-amber-300 shrink-0">
              <span className="text-sm leading-none">✏️✨</span>
            </div>
            <div>
              <div className="text-xs font-bold text-white">
                Ayuda para escribir con GAMETA GIA
              </div>
              <p className="text-[11px] text-neutral-300">
                Escribe el mensaje perfecto con sugerencia de redacción y estilo que solo tú puedes ver.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {GAMETA_STYLES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setGametaStyle(st)}
                className={`px-2.5 py-1 rounded-lg font-mono text-[11px] cursor-pointer border transition-colors ${
                  gametaStyle === st
                    ? 'bg-amber-400 text-black font-bold border-amber-200'
                    : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-amber-400/45'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={gametaDraft}
              onChange={(e) => setGametaDraft(e.target.value)}
              placeholder="Escribe tu idea o borrador aquí..."
              className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="button"
              disabled={gametaLoading}
              onClick={() => void handleTryGametaGia()}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#00ff66] via-sky-400 to-amber-300 text-black font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {gametaLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span>✏️✨</span>
              )}
              <span>{gametaLoading ? 'Probando...' : 'Probar'}</span>
            </button>
          </div>

          {gametaError && (
            <div className="text-xs text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{gametaError}</span>
            </div>
          )}

          {gametaSuggestion && (
            <div className="rounded-xl border border-amber-400/40 bg-neutral-900/85 p-3 space-y-2">
              <div className="text-[10px] font-mono text-amber-300">
                Sugerencia privada ({gametaStyle}) · Solo visible para ti
              </div>
              <p className="text-xs text-white whitespace-pre-wrap leading-relaxed">
                {gametaSuggestion}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onApplyGametaDraft(gametaSuggestion);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Usar en mensaje</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tool 4: Crear Stickers */}
      {activeTool === 'sticker' && (
        <div className="space-y-3 pt-1">
          <input
            ref={stickerFileRef}
            type="file"
            accept="image/*"
            onChange={(e) => void handleStickerImageSelected(e)}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={stickerCaption}
              onChange={(e) => setStickerCaption(e.target.value)}
              placeholder="Texto opcional en el sticker..."
              className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:border-[#00ff66] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => stickerFileRef.current?.click()}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sticker className="w-3.5 h-3.5" />
              <span>Crear sticker desde imagen</span>
            </button>
          </div>

          {stickerError && (
            <div className="text-xs text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{stickerError}</span>
            </div>
          )}

          {stickerPreview && (
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-neutral-900 border border-[#00ff66]/45">
              <img
                src={stickerPreview}
                alt="Vista previa sticker"
                className="w-16 h-16 rounded-xl object-contain bg-black/50"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveAndSendSticker(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#00ff66] text-black font-mono font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enviar sticker</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveAndSendSticker(false)}
                  className="px-3 py-1.5 rounded-lg bg-neutral-800 text-emerald-300 font-mono text-xs cursor-pointer"
                >
                  Solo guardar
                </button>
              </div>
            </div>
          )}

          {savedStickers.length === 0 && !stickerPreview ? (
            <p className="text-xs text-neutral-400 text-center py-3">
              Aún no has creado stickers. Sube cualquier foto o imagen para convertirla en sticker real.
            </p>
          ) : (
            savedStickers.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-36 overflow-y-auto">
                {savedStickers.map((stk) => (
                  <div
                    key={stk.id}
                    className="relative rounded-xl border border-neutral-800 bg-neutral-900 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSendSticker(stk.url);
                        onClose();
                      }}
                      className="w-full aspect-square cursor-pointer block"
                      title={`Enviar sticker ${stk.label}`}
                    >
                      <img src={stk.url} alt={stk.label} className="w-full h-full object-contain" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = savedStickers.filter((item) => item.id !== stk.id);
                        setSavedStickers(next);
                        persistSavedList(SAVED_STICKERS_KEY, next);
                      }}
                      className="absolute top-0.5 right-0.5 p-0.5 rounded bg-black/75 text-neutral-300 hover:text-rose-300 cursor-pointer"
                      aria-label="Eliminar sticker"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};

interface WexThreeDotsModalProps {
  modalType: 'new-group' | 'view-contact' | 'media' | 'disappearing' | 'background' | null;
  onClose: () => void;
  activeContact: ChatContact;
  allContacts: ChatContact[];
  messages: ChatMessage[];
  waMeUrl: string;
  currentDisappearing: DisappearingOption;
  currentBgStyle: ChatBgStyleId;
  onCreateGroup: (groupName: string, memberIds: string[]) => void;
  onStartVoiceCall: () => void;
  onStartVideoCall: () => void;
  onChangeDisappearing: (seconds: DisappearingOption) => void;
  onChangeBgStyle: (id: ChatBgStyleId) => void;
}

export const WexThreeDotsModal: React.FC<WexThreeDotsModalProps> = ({
  modalType,
  onClose,
  activeContact,
  allContacts,
  messages,
  waMeUrl,
  currentDisappearing,
  currentBgStyle,
  onCreateGroup,
  onStartVoiceCall,
  onStartVideoCall,
  onChangeDisappearing,
  onChangeBgStyle,
}) => {
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  if (!modalType) return null;

  const mediaMessages = messages.filter(
    (m) => m.imageUrl || m.videoUrl || m.gifUrl || m.stickerUrl || m.fileAttachment || m.audioUrl
  );

  const toggleMember = (id: string) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-neutral-950/95 p-5 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <h3 className="text-sm font-bold font-mono text-white flex items-center gap-2">
            {modalType === 'new-group' && (
              <>
                <Users className="w-4 h-4 text-[#00ff66]" />
                <span>Nuevo grupo en Wesxapp</span>
              </>
            )}
            {modalType === 'view-contact' && (
              <>
                <UserCheck className="w-4 h-4 text-[#00ff66]" />
                <span>Información del contacto</span>
              </>
            )}
            {modalType === 'media' && (
              <>
                <FolderOpen className="w-4 h-4 text-[#00ff66]" />
                <span>Archivos, fotos y videos ({mediaMessages.length})</span>
              </>
            )}
            {modalType === 'disappearing' && (
              <>
                <Clock className="w-4 h-4 text-[#00ff66]" />
                <span>Mensajes temporales</span>
              </>
            )}
            {modalType === 'background' && (
              <>
                <Palette className="w-4 h-4 text-[#00ff66]" />
                <span>Estilo de fondos</span>
              </>
            )}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {modalType === 'new-group' && (
          <div className="space-y-3">
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Nombre del grupo (ej. Equipo Wesxapp)..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:border-[#00ff66] focus:outline-none"
            />
            <div className="text-xs text-neutral-400 font-mono">
              Integrantes ({selectedMembers.length} seleccionados):
            </div>
            {allContacts.length === 0 ? (
              <p className="text-xs text-neutral-400">
                No tienes otros contactos guardados aún; puedes crear el grupo directamente.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {allContacts.map((c) => {
                  const checked = selectedMembers.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleMember(c.id)}
                      className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                        checked
                          ? 'bg-emerald-950/70 border-[#00ff66]/60 text-white'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300'
                      }`}
                    >
                      <span className="truncate">{c.name}</span>
                      {checked && <Check className="w-4 h-4 text-[#00ff66]" />}
                    </button>
                  );
                })}
              </div>
            )}
            <button
              type="button"
              disabled={!groupName.trim()}
              onClick={() => {
                onCreateGroup(groupName.trim(), selectedMembers);
                setGroupName('');
                setSelectedMembers([]);
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-[#00ff66] hover:bg-emerald-400 disabled:opacity-45 text-black font-mono font-bold text-xs cursor-pointer"
            >
              Crear grupo
            </button>
          </div>
        )}

        {modalType === 'view-contact' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {activeContact.avatar ? (
                <img
                  src={activeContact.avatar}
                  alt={activeContact.name}
                  className="w-14 h-14 rounded-full object-cover border border-emerald-500/45"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-emerald-950 border border-[#00ff66]/50 flex items-center justify-center text-lg font-mono font-bold text-[#00ff66]">
                  {activeContact.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-base font-bold text-white truncate">{activeContact.name}</div>
                <div className="text-xs font-mono text-emerald-300 truncate">
                  {activeContact.phone || 'Sin número telefónico'}
                </div>
                <div className="text-[11px] text-neutral-400">
                  {activeContact.about || 'Contacto guardado en Wesxapp'} · {messages.length} mensaje(s)
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartVoiceCall();
                }}
                className="py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/35 text-xs text-emerald-300 flex flex-col items-center gap-1 cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                <span>Llamar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartVideoCall();
                }}
                className="py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/35 text-xs text-emerald-300 flex flex-col items-center gap-1 cursor-pointer"
              >
                <Video className="w-4 h-4" />
                <span>Video</span>
              </button>
              {waMeUrl ? (
                <a
                  href={waMeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/45 text-xs text-emerald-200 flex flex-col items-center gap-1"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>wa.me</span>
                </a>
              ) : (
                <div className="py-2.5 rounded-xl bg-neutral-900/50 border border-neutral-800 text-xs text-neutral-500 flex flex-col items-center gap-1">
                  <ExternalLink className="w-4 h-4" />
                  <span>Sin tel.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {modalType === 'media' && (
          <div className="space-y-2.5">
            {mediaMessages.length === 0 ? (
              <p className="text-xs text-neutral-400 text-center py-6">
                Aún no hay archivos, fotos, videos, stickers ni audios en este chat.
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {mediaMessages.map((m) => (
                  <WexMediaGalleryRow key={m.id} msg={m} />
                ))}
              </div>
            )}
          </div>
        )}

        {modalType === 'disappearing' && (
          <div className="space-y-2.5">
            <p className="text-xs text-neutral-300">
              Los mensajes nuevos enviados con {activeContact.name} desaparecerán automáticamente al cumplirse el plazo elegido:
            </p>
            <div className="space-y-1.5">
              {DISAPPEARING_OPTIONS.map((opt) => (
                <button
                  key={opt.seconds}
                  type="button"
                  onClick={() => {
                    onChangeDisappearing(opt.seconds);
                    onClose();
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-mono flex items-center justify-between cursor-pointer ${
                    currentDisappearing === opt.seconds
                      ? 'bg-emerald-950/75 border-[#00ff66] text-[#00ff66] font-bold'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-200 hover:border-emerald-500/40'
                  }`}
                >
                  <span>{opt.label}</span>
                  {currentDisappearing === opt.seconds && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {modalType === 'background' && (
          <div className="space-y-2">
            {CHAT_BG_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  onChangeBgStyle(st.id);
                  onClose();
                }}
                className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                  currentBgStyle === st.id
                    ? 'bg-emerald-950/70 border-[#00ff66]'
                    : 'bg-neutral-900 border-neutral-800 hover:border-emerald-500/40'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg border border-white/15 shrink-0 ${st.swatchClass}`} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white">{st.label}</div>
                  <div className="text-[11px] text-neutral-400 truncate">{st.description}</div>
                </div>
                {currentBgStyle === st.id && <Check className="w-4 h-4 text-[#00ff66] shrink-0" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
