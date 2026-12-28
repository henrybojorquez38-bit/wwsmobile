import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  ImagePlus,
  FlipHorizontal,
  X,
  Film,
  Sparkles,
  Grid,
  MapPin,
} from 'lucide-react';

export type CreateMode = 'post' | 'reel' | 'story';

interface CreatePostModalProps {
  isOpen: boolean;
  initialMode?: CreateMode;
  onClose: () => void;
  onCreate: (payload: {
    mode: CreateMode;
    blob: Blob;
    mediaType: 'image' | 'video';
    caption: string;
    location: string;
    tags: string[];
  }) => Promise<void>;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  initialMode = 'post',
  onClose,
  onCreate,
}) => {
  const [mode, setMode] = useState<CreateMode>(initialMode);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facing, setFacing] = useState<'user' | 'environment'>('environment');
  const [cameraError, setCameraError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [selectedBlob, setSelectedBlob] = useState<Blob | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    if (!isOpen || !cameraOpen) {
      stopCamera();
      return;
    }
    let cancelled = false;
    const start = async () => {
      setCameraError('');
      stopCamera();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        setCameraError('No se pudo abrir la cámara. Usa "Galería" para subir una foto o video.');
      }
    };
    start();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, cameraOpen, facing]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setSelectedBlob(blob);
        setMediaType('image');
        setPreviewUrl(URL.createObjectURL(blob));
        setCameraOpen(false);
        stopCamera();
      },
      'image/jpeg',
      0.88
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const isVideo = file.type.startsWith('video/');
    setSelectedBlob(file);
    setMediaType(isVideo ? 'video' : 'image');
    setPreviewUrl(URL.createObjectURL(file));
    setCameraOpen(false);
    e.target.value = '';
  };

  const handleSubmit = async () => {
    if (!selectedBlob || saving) return;
    setSaving(true);
    try {
      const tags = tagsInput
        .split(/[\s,#]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      await onCreate({
        mode,
        blob: selectedBlob,
        mediaType,
        caption: caption.trim(),
        location: location.trim(),
        tags,
      });
      setSelectedBlob(null);
      setPreviewUrl('');
      setCaption('');
      setLocation('');
      setTagsInput('');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl border border-pink-400/45 bg-neutral-950/97 shadow-[0_0_40px_rgba(236,72,153,0.28)]"
      >
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-extrabold font-mono text-white">Crear contenido real</h3>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Mode selector */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/60 border border-white/10 text-xs font-mono">
            {[
              { id: 'post', label: 'Publicación', icon: Grid },
              { id: 'reel', label: 'Reel', icon: Film },
              { id: 'story', label: 'Historia', icon: Sparkles },
            ].map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id as CreateMode)}
                  className={`py-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-bold'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Camera / Gallery actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setCameraOpen((prev) => !prev)}
              className="py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-mono text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-pink-300" />
              <span>Usar cámara</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-mono text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 text-amber-300" />
              <span>Galería</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept={mode === 'reel' ? 'video/*,image/*' : 'image/*,video/*'}
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Live camera view */}
          {cameraOpen && (
            <div className="rounded-2xl bg-black border border-white/20 p-3 space-y-2.5">
              {cameraError ? (
                <p className="text-xs font-mono text-amber-200">{cameraError}</p>
              ) : (
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full max-h-64 rounded-xl object-cover bg-black"
                />
              )}
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleCapture}
                  disabled={Boolean(cameraError)}
                  className="px-4 py-2 rounded-xl bg-white text-black font-bold text-xs font-mono cursor-pointer disabled:opacity-40"
                >
                  Capturar
                </button>
                <button
                  type="button"
                  onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
                  className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-mono text-white flex items-center gap-1 cursor-pointer"
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  <span>Voltear</span>
                </button>
              </div>
            </div>
          )}

          {/* Media preview */}
          {previewUrl && (
            <div className="rounded-2xl bg-black border border-white/15 overflow-hidden">
              {mediaType === 'video' ? (
                <video src={previewUrl} controls className="w-full max-h-64 object-contain" />
              ) : (
                <img src={previewUrl} alt="Vista previa" className="w-full max-h-64 object-contain" />
              )}
            </div>
          )}

          {/* Details */}
          <div className="space-y-2.5 text-xs">
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Escribe un texto o descripción..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 focus:outline-none focus:border-pink-400"
            />
            {mode !== 'story' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="relative flex items-center">
                  <MapPin className="w-3.5 h-3.5 text-neutral-500 absolute left-3" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ubicación (opcional)"
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 focus:outline-none focus:border-pink-400"
                  />
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Etiquetas (ej. musica viaje)"
                  className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 focus:outline-none focus:border-pink-400"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!selectedBlob || saving}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 hover:brightness-110 disabled:opacity-40 text-white font-extrabold text-xs font-mono cursor-pointer shadow-[0_0_18px_rgba(236,72,153,0.35)]"
          >
            {saving
              ? 'Guardando en dispositivo...'
              : mode === 'story'
              ? 'Publicar historia'
              : mode === 'reel'
              ? 'Publicar reel'
              : 'Publicar en Feed'}
          </button>
        </div>
      </div>
    </div>
  );
};
