import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Camera,
  RefreshCw,
  Palette,
  Eye,
  Upload,
  Sparkles,
  Check,
  Trash2,
  Loader2,
  ImagePlus,
  Film,
  Music,
  ShieldAlert,
  Settings,
  Wand2,
} from 'lucide-react';

export type StoryEffect = 'none' | 'neon-blue' | 'matrix' | 'celestial' | 'bw' | 'vivid';

export interface LdtelStory {
  id: string;
  author: string;
  caption: string;
  channelHandle?: string;
  isBotAd?: boolean;
  imageUrl?: string;
  stickerSvg?: string;
  mediaUrl?: string;
  mediaType?: 'audio' | 'video';
  mediaName?: string;
  effect?: StoryEffect;
  memeTopText?: string;
  memeBottomText?: string;
  createdAt: string;
}

export const STORY_EFFECT_STYLES: Record<StoryEffect, { label: string; cssFilter: string }> = {
  none: { label: 'Normal', cssFilter: 'none' },
  'neon-blue': { label: 'Neón Azul', cssFilter: 'contrast(1.18) saturate(1.4) hue-rotate(15deg)' },
  matrix: { label: 'Matrix', cssFilter: 'contrast(1.2) saturate(1.3) hue-rotate(75deg)' },
  celestial: { label: 'Celestial', cssFilter: 'brightness(1.14) contrast(1.06) saturate(0.8)' },
  bw: { label: 'B/N', cssFilter: 'grayscale(1) contrast(1.18)' },
  vivid: { label: 'Vívido', cssFilter: 'saturate(1.65) contrast(1.1)' },
};

interface GiaStoryStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  authorName: string;
  isOwner: boolean;
  ownedChannelHandle?: string;
  onOpenTelegramSync: () => void;
  stories: LdtelStory[];
  onPublishStory: (story: LdtelStory) => void;
  onDeleteStory: (storyId: string) => void;
}

function extractSvgBlock(text: string): string {
  const match = text.match(/```(?:svg|xml)?\s*([\s\S]*?)```/i);
  if (match && match[1]) return match[1].trim();
  const rawMatch = text.match(/<svg[\s\S]*?<\/svg>/i);
  return rawMatch ? rawMatch[0].trim() : text.trim();
}

export function svgToSafeDataUrl(svg: string): string {
  const trimmed = svg.trim();
  if (!trimmed.toLowerCase().includes('<svg')) return '';
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(trimmed)}`;
}

export const GiaStoryStudioModal: React.FC<GiaStoryStudioModalProps> = ({
  isOpen,
  onClose,
  authorName,
  isOwner,
  ownedChannelHandle,
  onOpenTelegramSync,
  stories,
  onPublishStory,
  onDeleteStory,
}) => {
  const [isAiMenuOpen, setIsAiMenuOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [caption, setCaption] = useState('');
  const [effect, setEffect] = useState<StoryEffect>('none');
  const [memeTopText, setMemeTopText] = useState('');
  const [memeBottomText, setMemeBottomText] = useState('');
  const [storyImage, setStoryImage] = useState<string | null>(null);
  const [stickerSvg, setStickerSvg] = useState<string | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'audio' | 'video' | undefined>();
  const [mediaName, setMediaName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publishedToast, setPublishedToast] = useState(false);

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const shortInputRef = useRef<HTMLInputElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);
  const aiMenuRef = useRef<HTMLDivElement>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setIsAiMenuOpen(false);
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (aiMenuRef.current && !aiMenuRef.current.contains(e.target as Node)) {
        setIsAiMenuOpen(false);
      }
    };
    if (isAiMenuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isAiMenuOpen]);

  const startCamera = async (mode: 'user' | 'environment') => {
    setErrorMsg(null);
    stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Este navegador no permite acceso directo a cámara. Usa Galería.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setErrorMsg('No se pudo abrir la cámara. Puedes subir una imagen desde Galería.');
    }
  };

  const handleCameraAction = async () => {
    setIsAiMenuOpen(false);
    if (!cameraActive) {
      await startCamera(facingMode);
    } else {
      const nextMode = facingMode === 'user' ? 'environment' : 'user';
      setFacingMode(nextMode);
      await startCamera(nextMode);
    }
  };

  const captureCameraFrame = (): string | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(video.videoWidth, 960);
    canvas.height = Math.round((canvas.width / video.videoWidth) * video.videoHeight);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  };

  const handleCapturePhoto = () => {
    const frame = captureCameraFrame();
    if (!frame) {
      setErrorMsg('La cámara aún no está lista.');
      return;
    }
    setStoryImage(frame);
    setErrorMsg(null);
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStoryImage(reader.result);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleShortUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('El short debe pesar menos de 15 MB para reproducción segura.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaUrl(reader.result);
        setMediaType('video');
        setMediaName(file.name);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      setErrorMsg('El archivo MP3/MP4/WAV debe pesar menos de 12 MB.');
      return;
    }
    const isVideoMp4 = file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaUrl(reader.result);
        setMediaType(isVideoMp4 ? 'video' : 'audio');
        setMediaName(file.name);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGenerateSticker = async () => {
    setIsAiMenuOpen(false);
    setErrorMsg(null);
    setLoading(true);
    try {
      const topic = prompt.trim();
      const instruction = topic
        ? `Crea un sticker SVG limpio, compacto (viewBox="0 0 200 200") y creativo sobre: "${topic}". Sin scripts ni eventos inline. Devuelve únicamente el código SVG dentro de \`\`\`svg.`
        : 'Crea un sticker SVG futurista azul neón con aura plateada y un pequeño robot Android blanco sonriente (viewBox="0 0 200 200"). Sin scripts ni eventos inline. Devuelve únicamente el código SVG dentro de \`\`\`svg.';

      const res = await fetch('/api/seta/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: instruction, tool: 'svg', useWebSearch: false }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'No se pudo generar el sticker.');
      const extracted = extractSvgBlock(String(data?.reply || ''));
      if (extracted.toLowerCase().includes('<svg')) {
        setStickerSvg(extracted);
      } else {
        setErrorMsg('GIA no devolvió un SVG válido; intenta describir tu sticker.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al generar sticker.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyEffectsOrMeme = async () => {
    const text = prompt.trim();
    if (!text) return;
    setErrorMsg(null);
    const lower = text.toLowerCase();

    // Quick local visual effect detection
    if (lower.includes('matrix') || lower.includes('verde')) {
      setEffect('matrix');
    } else if (lower.includes('azul') || lower.includes('neón') || lower.includes('neon')) {
      setEffect('neon-blue');
    } else if (lower.includes('celestial') || lower.includes('plata')) {
      setEffect('celestial');
    } else if (lower.includes('blanco y negro') || lower.includes('b/n')) {
      setEffect('bw');
    } else if (lower.includes('vívido') || lower.includes('vivido') || lower.includes('brillo')) {
      setEffect('vivid');
    }

    // If user asks for a sticker inside the text bar, generate one with GIA
    if (lower.includes('sticker')) {
      await handleGenerateSticker();
      return;
    }

    // Otherwise if user mentions meme or wants a creative caption overlay
    if (lower.includes('meme')) {
      setLoading(true);
      try {
        const res = await fetch('/api/seta/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `Crea un texto corto de meme (máximo 10 palabras) en español sobre: "${text}". Devuelve solo la frase sin comillas ni explicaciones.`,
            tool: 'general',
            useWebSearch: false,
          }),
        });
        const data = await res.json();
        if (res.ok && data?.reply) {
          const phrase = String(data.reply).trim().slice(0, 70);
          setMemeTopText(phrase.toUpperCase());
          if (!caption.trim()) setCaption(phrase);
        }
      } catch {
        setMemeTopText(text.toUpperCase().slice(0, 60));
      } finally {
        setLoading(false);
      }
      return;
    }

    // General effect / caption suggestion
    if (!caption.trim()) setCaption(text);
  };

  const handleRunVision = async () => {
    setIsAiMenuOpen(false);
    setErrorMsg(null);
    let targetImg = storyImage;
    if (!targetImg && cameraActive) {
      targetImg = captureCameraFrame();
      if (targetImg) setStoryImage(targetImg);
    }
    if (!targetImg) {
      setErrorMsg('Primero activa la cámara o sube una imagen de Galería.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ldtel/gia-vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: targetImg,
          prompt:
            prompt.trim() ||
            'Describe en español lo que ves en esta imagen en un tono creativo para una historia de LDtel.',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'No se pudo analizar la imagen.');
      setCaption(String(data?.description || '').trim());
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al analizar la imagen.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = () => {
    if (!isOwner) {
      setErrorMsg('Solo los dueños de canales o grupos pueden subir historias a la pantalla de QR.');
      return;
    }
    const cleanCaption = caption.trim();
    if (!cleanCaption && !storyImage && !stickerSvg && !mediaUrl) {
      setErrorMsg('Agrega texto, foto, sticker, short o música antes de publicar.');
      return;
    }

    const newStory: LdtelStory = {
      id: `story-${Date.now()}`,
      author: authorName || 'Dueño de canal',
      channelHandle: ownedChannelHandle ? `@${ownedChannelHandle}` : undefined,
      isBotAd: false,
      caption: cleanCaption || 'Nueva historia en LDtel',
      imageUrl: storyImage || undefined,
      stickerSvg: stickerSvg || undefined,
      mediaUrl: mediaUrl || undefined,
      mediaType,
      mediaName: mediaName || undefined,
      effect,
      memeTopText: memeTopText.trim() || undefined,
      memeBottomText: memeBottomText.trim() || undefined,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onPublishStory(newStory);
    setPublishedToast(true);
    setCaption('');
    setPrompt('');
    setStoryImage(null);
    setStickerSvg(null);
    setMediaUrl(null);
    setMediaType(undefined);
    setMediaName('');
    setMemeTopText('');
    setMemeBottomText('');
    setEffect('none');
    stopCamera();
    setTimeout(() => setPublishedToast(false), 2200);
  };

  if (!isOpen) return null;

  const safeStickerUrl = stickerSvg ? svgToSafeDataUrl(stickerSvg) : '';
  const activeFilter = STORY_EFFECT_STYLES[effect].cssFilter;
  const userStories = stories.filter((s) => !s.isBotAd);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl overflow-hidden bg-gradient-to-br from-[#021933]/97 via-[#053563]/96 to-[#084c82]/96 border-2 border-slate-100/85 shadow-[0_0_45px_rgba(0,229,255,0.45),0_0_80px_rgba(226,232,240,0.28)] text-white font-sans"
      >
        {/* Header with clickable AI Star Logo dropdown */}
        <div className="relative z-30 px-5 py-3.5 border-b border-slate-200/40 bg-sky-500/15 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0" ref={aiMenuRef}>
              <button
                type="button"
                onClick={() => setIsAiMenuOpen((prev) => !prev)}
                className={`w-10 h-10 rounded-full bg-cyan-400/25 hover:bg-cyan-300/35 border-2 flex items-center justify-center cursor-pointer transition-all ${
                  isAiMenuOpen
                    ? 'border-white shadow-[0_0_18px_rgba(255,255,255,0.8)] scale-105'
                    : 'border-slate-100/90 shadow-[0_0_12px_rgba(0,229,255,0.5)]'
                }`}
                title="Abrir herramientas de Estudio IA (Cámara, Stickers, Galería, Short, Música)"
                aria-label="Abrir herramientas de IA"
                aria-expanded={isAiMenuOpen}
              >
                <Sparkles className="w-5 h-5 text-white" />
              </button>

              {isAiMenuOpen && (
                <div className="absolute left-0 top-full mt-2 w-60 rounded-2xl bg-[#042342]/98 backdrop-blur-xl border-2 border-slate-200/80 shadow-[0_12px_36px_rgba(0,0,0,0.5),0_0_22px_rgba(0,229,255,0.35)] p-2 space-y-1 z-50">
                  <button
                    type="button"
                    onClick={() => void handleCameraAction()}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2.5 text-slate-100 hover:bg-sky-700/60 cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-cyan-200" />
                    <span>{cameraActive ? 'Voltear cámara' : 'Cámara'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleGenerateSticker()}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2.5 text-slate-100 hover:bg-sky-700/60 cursor-pointer"
                  >
                    <Palette className="w-4 h-4 text-cyan-200" />
                    <span>Stickers (IA)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsAiMenuOpen(false);
                      galleryInputRef.current?.click();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2.5 text-slate-100 hover:bg-sky-700/60 cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-cyan-200" />
                    <span>Galería</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsAiMenuOpen(false);
                      shortInputRef.current?.click();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2.5 text-slate-100 hover:bg-sky-700/60 cursor-pointer"
                  >
                    <Film className="w-4 h-4 text-cyan-200" />
                    <span>Short (video)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsAiMenuOpen(false);
                      musicInputRef.current?.click();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2.5 text-slate-100 hover:bg-sky-700/60 cursor-pointer"
                  >
                    <Music className="w-4 h-4 text-cyan-200" />
                    <span>Música (MP3 / MP4 / WAV)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleRunVision()}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2.5 text-slate-100 hover:bg-sky-700/60 cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-cyan-200" />
                    <span>Ver imagen</span>
                  </button>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-extrabold font-mono text-white truncate">
                Estudio IA · Historias LDtel
              </h3>
              <p className="text-[11px] text-sky-100/80 truncate">
                Toca la estrella IA para abrir cámara, stickers, galería, short y música
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full border border-slate-200/50 bg-sky-900/50 hover:bg-sky-800 text-slate-100 cursor-pointer transition-colors"
            title="Cerrar Estudio IA"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Hidden media pickers */}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleGalleryUpload}
            className="hidden"
          />
          <input
            ref={shortInputRef}
            type="file"
            accept="video/mp4,video/webm,video/*"
            onChange={handleShortUpload}
            className="hidden"
          />
          <input
            ref={musicInputRef}
            type="file"
            accept=".mp3,.mp4,.wav,audio/*,video/mp4"
            onChange={handleMusicUpload}
            className="hidden"
          />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Owner-only QR screen notice */}
          {!isOwner && (
            <div className="p-3.5 rounded-2xl bg-amber-950/60 border border-amber-400/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-amber-100">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>
                  Solo los <strong>dueños de canales o grupos</strong> pueden subir historias a la
                  pantalla segura de QR.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTelegramSync();
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-100 font-mono text-[11px] flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Ajustes TG</span>
              </button>
            </div>
          )}

          {/* Effects / Stickers / Memes Prompt Bar */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Wand2 className="w-3.5 h-3.5 text-cyan-200/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && void handleApplyEffectsOrMeme()}
                  placeholder="Describe efectos, stickers o memes para tu imagen..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-sky-950/65 border border-slate-200/45 text-xs text-white placeholder-sky-200/45 focus:outline-none focus:border-cyan-300"
                />
              </div>
              <button
                type="button"
                disabled={loading || !prompt.trim()}
                onClick={() => void handleApplyEffectsOrMeme()}
                className="px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 text-sky-950 font-bold text-xs font-mono cursor-pointer shrink-0"
              >
                Aplicar
              </button>
            </div>

            {/* Visual effect filter chips */}
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(STORY_EFFECT_STYLES) as StoryEffect[]).map((fxKey) => (
                <button
                  key={fxKey}
                  type="button"
                  onClick={() => setEffect(fxKey)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono border cursor-pointer transition-colors ${
                    effect === fxKey
                      ? 'bg-slate-100 text-sky-950 border-white font-bold'
                      : 'bg-sky-950/50 text-sky-100 border-slate-200/35 hover:border-cyan-300'
                  }`}
                >
                  {STORY_EFFECT_STYLES[fxKey].label}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="p-3 rounded-xl bg-sky-900/60 border border-cyan-300/45 flex items-center gap-2.5 text-xs font-mono text-cyan-100">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-300 shrink-0" />
              <span>Procesando con Estudio IA...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-400/60 text-xs text-rose-100">
              {errorMsg}
            </div>
          )}

          {publishedToast && (
            <div className="p-3 rounded-xl bg-emerald-950/75 border border-emerald-400/70 text-xs font-mono text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-300" />
              <span>¡Historia publicada en el cuadro QR seguro!</span>
            </div>
          )}

          {/* Live Camera Preview */}
          {cameraActive && (
            <div className="rounded-2xl overflow-hidden border border-cyan-300/60 bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full max-h-56 object-cover"
                style={{ filter: activeFilter }}
              />
              <div className="p-2.5 bg-sky-950/90 border-t border-slate-200/25 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => void handleCameraAction()}
                  className="px-3 py-1.5 rounded-lg bg-sky-800/80 hover:bg-sky-700 border border-slate-200/40 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Voltear</span>
                </button>
                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-sky-950 font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Capturar</span>
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-3 py-1.5 rounded-lg bg-rose-900/70 hover:bg-rose-800 text-xs font-mono cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}

          {/* Story Composer Preview */}
          <div className="rounded-2xl border border-slate-200/45 bg-sky-400/12 p-3.5 space-y-3">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-100 flex items-center justify-between">
              <span>Vista previa segura</span>
              {(storyImage || stickerSvg || mediaUrl) && (
                <button
                  type="button"
                  onClick={() => {
                    setStoryImage(null);
                    setStickerSvg(null);
                    setMediaUrl(null);
                    setMediaType(undefined);
                    setMediaName('');
                  }}
                  className="text-[10px] font-mono text-sky-200 hover:text-white underline cursor-pointer"
                >
                  Limpiar media
                </button>
              )}
            </div>

            {(storyImage || safeStickerUrl) && (
              <div className="relative rounded-2xl overflow-hidden bg-sky-950/70 border border-slate-200/40 min-h-[140px] flex items-center justify-center">
                {storyImage && (
                  <img
                    src={storyImage}
                    alt="Vista previa"
                    className="w-full max-h-56 object-contain"
                    style={{ filter: activeFilter }}
                  />
                )}
                {safeStickerUrl && (
                  <img
                    src={safeStickerUrl}
                    alt="Sticker"
                    className={`${
                      storyImage
                        ? 'absolute bottom-2 right-2 w-20 h-20'
                        : 'w-28 h-28 my-3'
                    } object-contain drop-shadow-[0_0_12px_rgba(0,229,255,0.6)]`}
                  />
                )}
                {memeTopText.trim() && (
                  <div className="absolute top-2 left-2 right-2 text-center text-xs sm:text-sm font-black tracking-wide text-white uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] break-words">
                    {memeTopText}
                  </div>
                )}
                {memeBottomText.trim() && (
                  <div className="absolute bottom-2 left-2 right-2 text-center text-xs sm:text-sm font-black tracking-wide text-white uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] break-words">
                    {memeBottomText}
                  </div>
                )}
              </div>
            )}

            {mediaUrl && mediaType === 'video' && (
              <video
                src={mediaUrl}
                controls
                playsInline
                className="w-full max-h-52 rounded-xl bg-black border border-slate-200/35"
              />
            )}

            {mediaUrl && mediaType === 'audio' && (
              <div className="p-2.5 rounded-xl bg-sky-950/70 border border-cyan-300/35 space-y-1">
                <div className="text-[11px] font-mono text-cyan-200 truncate">🎵 {mediaName}</div>
                <audio src={mediaUrl} controls className="w-full h-8" />
              </div>
            )}

            {/* Meme Top / Bottom inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={memeTopText}
                onChange={(e) => setMemeTopText(e.target.value)}
                placeholder="Texto meme arriba (opcional)"
                className="px-3 py-1.5 rounded-xl bg-sky-950/60 border border-slate-200/35 text-[11px] text-white placeholder-sky-200/40 focus:outline-none focus:border-cyan-300"
              />
              <input
                type="text"
                value={memeBottomText}
                onChange={(e) => setMemeBottomText(e.target.value)}
                placeholder="Texto meme abajo (opcional)"
                className="px-3 py-1.5 rounded-xl bg-sky-950/60 border border-slate-200/35 text-[11px] text-white placeholder-sky-200/40 focus:outline-none focus:border-cyan-300"
              />
            </div>

            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={2}
              placeholder="Texto o pie de tu historia..."
              className="w-full px-3 py-2 rounded-xl bg-sky-950/60 border border-slate-200/40 text-xs text-white placeholder-sky-200/45 focus:outline-none focus:border-cyan-300 resize-none"
            />

            <button
              type="button"
              disabled={!isOwner}
              onClick={handlePublish}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-300 to-slate-100 hover:brightness-105 disabled:opacity-45 text-sky-950 font-extrabold text-xs font-mono flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] cursor-pointer transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>
                {isOwner
                  ? 'Publicar historia en el cuadro QR'
                  : 'Requiere ser dueño de canal o grupo'}
              </span>
            </button>
          </div>

          {/* Own uploaded stories */}
          {userStories.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-100 border-b border-slate-200/30 pb-1">
                Tus historias subidas ({userStories.length})
              </div>
              <div className="space-y-2">
                {userStories.map((st) => (
                  <div
                    key={st.id}
                    className="p-2.5 rounded-xl bg-sky-950/60 border border-slate-200/35 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{st.caption}</div>
                      <div className="text-[10px] font-mono text-sky-200/75">
                        {st.createdAt} {st.channelHandle ? `· ${st.channelHandle}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteStory(st.id)}
                      className="p-1.5 rounded-lg text-sky-200/70 hover:text-rose-300 hover:bg-rose-950/40 cursor-pointer shrink-0"
                      title="Eliminar historia"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
