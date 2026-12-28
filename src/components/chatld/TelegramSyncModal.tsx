import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  ArrowLeft,
  Phone,
  AtSign,
  User,
  Camera,
  Shield,
  Bot,
  Plus,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  Users,
  MessageSquare,
  Palette,
  QrCode,
  Archive,
  ArchiveRestore,
  ImagePlus,
  FlipHorizontal,
  Pencil,
} from 'lucide-react';
import {
  PermissionsSyncPanel,
  ImportedDeviceContact,
} from '../shared/PermissionsSyncPanel';

export interface TelegramBotItem {
  id: string;
  name: string;
  username: string; // without leading @
  description: string;
}

export interface TelegramContactItem {
  id: string;
  name: string;
  username: string; // without leading @
  about?: string;
}

export interface LdtelPostItem {
  id: string;
  mediaUrl: string;
  caption: string;
  createdAt: string;
  archived: boolean;
}

export interface LdtelNeonBgOption {
  id: string;
  label: string;
  swatch: string;
  containerClass: string;
}

export const LDTEL_NEON_BACKGROUNDS: LdtelNeonBgOption[] = [
  {
    id: 'sky-neon',
    label: 'Azul Cielo',
    swatch: 'linear-gradient(135deg,#0ea5e9,#0284c7,#0c4a6e)',
    containerClass: 'bg-gradient-to-br from-sky-500/95 via-sky-700/95 to-sky-950/98',
  },
  {
    id: 'cyan-electric',
    label: 'Cian Eléctrico',
    swatch: 'linear-gradient(135deg,#06b6d4,#0891b2,#083344)',
    containerClass: 'bg-gradient-to-br from-cyan-500/95 via-cyan-800/95 to-slate-950/98',
  },
  {
    id: 'matrix-green',
    label: 'Matrix Neón',
    swatch: 'linear-gradient(135deg,#00ff66,#059669,#022c22)',
    containerClass: 'bg-gradient-to-br from-emerald-500/92 via-emerald-900/96 to-[#02140c]/98',
  },
  {
    id: 'plasma-purple',
    label: 'Plasma Morado',
    swatch: 'linear-gradient(135deg,#a855f7,#7e22ce,#1e1b4b)',
    containerClass: 'bg-gradient-to-br from-purple-600/92 via-purple-950/96 to-slate-950/98',
  },
  {
    id: 'magenta-cyber',
    label: 'Magenta Cyber',
    swatch: 'linear-gradient(135deg,#e879f9,#c026d3,#4a044e)',
    containerClass: 'bg-gradient-to-br from-fuchsia-500/92 via-fuchsia-950/96 to-[#17031c]/98',
  },
  {
    id: 'solar-gold',
    label: 'Dorado Solar',
    swatch: 'linear-gradient(135deg,#f59e0b,#d97706,#451a03)',
    containerClass: 'bg-gradient-to-br from-amber-500/90 via-amber-900/95 to-neutral-950/98',
  },
  {
    id: 'crimson-neon',
    label: 'Rojo Carmesí',
    swatch: 'linear-gradient(135deg,#f43f5e,#be123c,#4c0519)',
    containerClass: 'bg-gradient-to-br from-rose-500/92 via-rose-950/96 to-[#1c040b]/98',
  },
  {
    id: 'arctic-teal',
    label: 'Turquesa Ártico',
    swatch: 'linear-gradient(135deg,#14b8a6,#0f766e,#042f2e)',
    containerClass: 'bg-gradient-to-br from-teal-500/92 via-teal-900/96 to-slate-950/98',
  },
  {
    id: 'indigo-deep',
    label: 'Índigo Neón',
    swatch: 'linear-gradient(135deg,#6366f1,#4338ca,#1e1b4b)',
    containerClass: 'bg-gradient-to-br from-indigo-500/92 via-indigo-950/96 to-slate-950/98',
  },
  {
    id: 'laser-emerald',
    label: 'Esmeralda Láser',
    swatch: 'linear-gradient(135deg,#10b981,#047857,#064e3b)',
    containerClass: 'bg-gradient-to-br from-emerald-400/88 via-teal-950/96 to-black/98',
  },
  {
    id: 'fire-orange',
    label: 'Naranja Fuego',
    swatch: 'linear-gradient(135deg,#f97316,#c2410c,#431407)',
    containerClass: 'bg-gradient-to-br from-orange-500/92 via-orange-950/96 to-neutral-950/98',
  },
  {
    id: 'pink-neon',
    label: 'Rosa Neón',
    swatch: 'linear-gradient(135deg,#ec4899,#be185d,#500724)',
    containerClass: 'bg-gradient-to-br from-pink-500/90 via-pink-950/96 to-[#1a030f]/98',
  },
  {
    id: 'astral-violet',
    label: 'Violeta Astral',
    swatch: 'linear-gradient(135deg,#8b5cf6,#6d28d9,#2e1065)',
    containerClass: 'bg-gradient-to-br from-violet-500/92 via-violet-950/96 to-[#0c041c]/98',
  },
  {
    id: 'sapphire-star',
    label: 'Zafiro Estelar',
    swatch: 'linear-gradient(135deg,#3b82f6,#1d4ed8,#172554)',
    containerClass: 'bg-gradient-to-br from-blue-500/92 via-blue-950/96 to-[#050b1f]/98',
  },
  {
    id: 'lime-radiant',
    label: 'Lima Radiante',
    swatch: 'linear-gradient(135deg,#84cc16,#4d7c0f,#1a2e05)',
    containerClass: 'bg-gradient-to-br from-lime-500/88 via-lime-950/96 to-neutral-950/98',
  },
  {
    id: 'atomic-coral',
    label: 'Coral Atómico',
    swatch: 'linear-gradient(135deg,#fb7185,#ea580c,#450a0a)',
    containerClass: 'bg-gradient-to-br from-rose-400/88 via-orange-950/95 to-black/98',
  },
  {
    id: 'celestial-silver',
    label: 'Plata Celestial',
    swatch: 'linear-gradient(135deg,#e2e8f0,#64748b,#0f172a)',
    containerClass: 'bg-gradient-to-br from-slate-400/90 via-slate-800/95 to-slate-950/98',
  },
  {
    id: 'onyx-cyber',
    label: 'Ónix Cyber',
    swatch: 'linear-gradient(135deg,#38bdf8,#1e293b,#020617)',
    containerClass: 'bg-gradient-to-br from-slate-900/98 via-[#071525]/98 to-black/99',
  },
  {
    id: 'aurora-boreal',
    label: 'Aurora Boreal',
    swatch: 'linear-gradient(135deg,#2dd4bf,#3b82f6,#7e22ce)',
    containerClass: 'bg-gradient-to-br from-teal-500/88 via-blue-900/95 to-purple-950/98',
  },
  {
    id: 'copper-volcanic',
    label: 'Cobre Volcánico',
    swatch: 'linear-gradient(135deg,#fbbf24,#ea580c,#7f1d1d)',
    containerClass: 'bg-gradient-to-br from-amber-500/88 via-orange-900/95 to-red-950/98',
  },
];

export interface TelegramSyncProfile {
  phone: string;
  username: string; // without leading @
  displayName: string;
  bio?: string;
  photoUrl?: string;
  neonBgId?: string;
  isOwner: boolean;
  ownedChannelHandle: string;
  bots: TelegramBotItem[];
  contacts: TelegramContactItem[];
}

interface TelegramSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: TelegramSyncProfile;
  onSaveProfile: (next: TelegramSyncProfile) => void;
  onOpenBotInLdtel?: (bot: TelegramBotItem) => void;
}

const QR_BACKDROP_IMG = '/assets/aistudio/IMG_20261226_125714_333_ae32c01b.png';
const POSTS_STORAGE_KEY = 'wesxapp_ldtel_posts';

function cleanHandle(raw: string): string {
  return raw.trim().replace(/^@+/, '').replace(/^https?:\/\/t\.me\//i, '').replace(/^t\.me\//i, '').replace(/[^a-zA-Z0-9_]/g, '');
}

function loadPosts(): LdtelPostItem[] {
  try {
    const raw = localStorage.getItem(POSTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LdtelPostItem[]) : [];
  } catch {
    return [];
  }
}

export const TelegramSyncModal: React.FC<TelegramSyncModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
  onOpenBotInLdtel,
}) => {
  const [phone, setPhone] = useState(profile.phone);
  const [username, setUsername] = useState(profile.username || 'scaner18');
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio || '');
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl || '');
  const [neonBgId, setNeonBgId] = useState(profile.neonBgId || 'sky-neon');
  const [isOwner, setIsOwner] = useState(profile.isOwner);
  const [ownedChannelHandle, setOwnedChannelHandle] = useState(profile.ownedChannelHandle);
  const [bots, setBots] = useState<TelegramBotItem[]>(profile.bots);
  const [contacts, setContacts] = useState<TelegramContactItem[]>(profile.contacts);

  // Posts & archived posts
  const [posts, setPosts] = useState<LdtelPostItem[]>(loadPosts);
  const [postsTab, setPostsTab] = useState<'active' | 'archived'>('active');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'user' | 'environment'>('environment');
  const [cameraError, setCameraError] = useState('');
  const [capturedPostUrl, setCapturedPostUrl] = useState('');
  const [postCaption, setPostCaption] = useState('');

  // Edit info toggle
  const [editingInfo, setEditingInfo] = useState(false);

  // Bots / Contacts inputs
  const [newBotName, setNewBotName] = useState('');
  const [newBotUsername, setNewBotUsername] = useState('');
  const [newBotDesc, setNewBotDesc] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [newContactUsername, setNewContactUsername] = useState('');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const postFileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
    } catch {}
  }, [posts]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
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
          video: { facingMode: cameraFacing },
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
        setCameraError('No se pudo abrir la cámara. Puedes subir una imagen desde tu galería.');
      }
    };
    start();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, cameraOpen, cameraFacing]);

  if (!isOpen) return null;

  const activeBg =
    LDTEL_NEON_BACKGROUNDS.find((bg) => bg.id === neonBgId) || LDTEL_NEON_BACKGROUNDS[0];
  const effectiveHandle = cleanHandle(username) || 'scaner18';
  const telegramUrl = `https://t.me/${effectiveHandle}`;
  const telegramShortLink = `t.me/${effectiveHandle}`;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCaptureCameraFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturedPostUrl(canvas.toDataURL('image/jpeg', 0.85));
    setCameraOpen(false);
    stopCamera();
  };

  const handlePostFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCapturedPostUrl(reader.result);
        setCameraOpen(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePublishPost = () => {
    if (!capturedPostUrl) return;
    const newPost: LdtelPostItem = {
      id: `post-${Date.now()}`,
      mediaUrl: capturedPostUrl,
      caption: postCaption.trim() || 'Nuevo post en LDtel',
      createdAt: new Date().toLocaleDateString([], { day: '2-digit', month: 'short' }) + ' · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      archived: false,
    };
    setPosts((prev) => [newPost, ...prev]);
    setCapturedPostUrl('');
    setPostCaption('');
    setPostsTab('active');
  };

  const handleToggleArchive = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, archived: !p.archived } : p))
    );
  };

  const handleDeletePost = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddBot = () => {
    const handle = cleanHandle(newBotUsername);
    if (!handle) return;
    const bot: TelegramBotItem = {
      id: `tg-bot-${Date.now()}`,
      name: newBotName.trim() || `@${handle}`,
      username: handle,
      description: newBotDesc.trim() || 'Bot propio sincronizado con Telegram',
    };
    setBots((prev) => [bot, ...prev.filter((b) => b.username.toLowerCase() !== handle.toLowerCase())]);
    setNewBotName('');
    setNewBotUsername('');
    setNewBotDesc('');
  };

  const handleAddContact = () => {
    const handle = cleanHandle(newContactUsername);
    if (!handle && !newContactName.trim()) return;
    const finalHandle = handle || cleanHandle(newContactName) || `usuario_${Date.now()}`;
    const contact: TelegramContactItem = {
      id: `tg-contact-${Date.now()}`,
      name: newContactName.trim() || `@${finalHandle}`,
      username: finalHandle,
      about: 'Contacto de Telegram en LDtel',
    };
    setContacts((prev) => [contact, ...prev]);
    setNewContactName('');
    setNewContactUsername('');
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleSave = () => {
    const next: TelegramSyncProfile = {
      phone: phone.trim(),
      username: effectiveHandle,
      displayName: displayName.trim(),
      bio: bio.trim(),
      photoUrl: photoUrl || undefined,
      neonBgId,
      isOwner,
      ownedChannelHandle: cleanHandle(ownedChannelHandle),
      bots,
      contacts,
    };
    onSaveProfile(next);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
    }, 2000);
  };

  const visiblePosts = posts.filter((p) => (postsTab === 'archived' ? p.archived : !p.archived));

  return (
    <div
      className={`fixed inset-0 z-50 ${activeBg.containerClass} overflow-y-auto text-white font-sans transition-colors duration-300`}
    >
      {/* Full-page inner container */}
      <div className="min-h-screen w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 pb-24 space-y-6">
        {/* Top Full-Page Header */}
        <div className="sticky top-0 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 backdrop-blur-xl bg-black/25 border-b border-white/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-black/35 hover:bg-black/55 border border-white/40 text-xs font-mono text-white flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a LDtel</span>
            </button>

            <div className="min-w-0 hidden sm:block">
              <h2 className="text-sm font-extrabold font-mono text-white truncate">
                Ajustes de LDtel · Telegram
              </h2>
              <p className="text-[11px] text-white/75 truncate">
                {telegramShortLink} · Llave QR automática · 20 fondos neón
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-extrabold text-xs font-mono cursor-pointer shadow"
            >
              {savedToast ? '¡Guardado!' : 'Guardar'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-black/35 hover:bg-black/55 border border-white/35 text-white cursor-pointer"
              title="Cerrar ajustes"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 1. Profile + Auto-Generated Credential QR Key */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* Auto-generated QR credential card matching user's Telegram QR screenshot */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-white/60 shadow-[0_0_32px_rgba(255,255,255,0.22)] min-h-[340px] flex flex-col items-center justify-center p-5">
            <img
              src={QR_BACKDROP_IMG}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none"
            />
            <div className="absolute inset-0 bg-sky-900/20 pointer-events-none" />

            <div className="relative z-10 bg-white rounded-[28px] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.35)] flex flex-col items-center gap-2.5 max-w-[260px] w-full">
              <div className="relative flex items-center justify-center">
                <QRCodeSVG
                  value={telegramUrl}
                  size={176}
                  bgColor="#ffffff"
                  fgColor="#2563eb"
                  level="H"
                />
                {/* Center Telegram paper-plane icon badge */}
                <div className="w-10 h-10 rounded-full bg-[#2563eb] border-[3px] border-white flex items-center justify-center shadow absolute">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
                    <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
                  </svg>
                </div>
              </div>

              <div className="text-center">
                <div className="text-lg font-black tracking-tight text-[#2563eb] font-mono break-all">
                  @{effectiveHandle.toUpperCase()}
                </div>
                <div className="text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1 mt-0.5">
                  <QrCode className="w-3 h-3 text-[#2563eb]" />
                  <span>Llave QR automática de credenciales</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyText('qr-link', telegramUrl)}
                className="px-3 py-1.5 rounded-xl bg-black/55 hover:bg-black/75 border border-white/45 text-xs font-mono text-white flex items-center gap-1.5 cursor-pointer backdrop-blur-sm"
              >
                {copiedId === 'qr-link' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedId === 'qr-link' ? 'Copiado' : telegramShortLink}</span>
              </button>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-white text-sky-950 font-bold text-xs font-mono flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir</span>
              </a>
            </div>
          </div>

          {/* 2. Neon Background Picker (20 distinct neon backgrounds) */}
          <div className="rounded-3xl bg-black/35 backdrop-blur-md border border-white/30 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold font-mono text-white flex items-center gap-2">
                  <Palette className="w-4 h-4 text-cyan-200" />
                  <span>Fondo neón (20 temas)</span>
                </h3>
                <span className="text-[11px] font-mono text-white/80">{activeBg.label}</span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {LDTEL_NEON_BACKGROUNDS.map((bg) => {
                  const selected = bg.id === neonBgId;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setNeonBgId(bg.id)}
                      className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'border-white bg-white/20 shadow-[0_0_14px_rgba(255,255,255,0.55)] scale-105'
                          : 'border-white/20 bg-black/25 hover:border-white/60'
                      }`}
                      title={bg.label}
                    >
                      <span
                        className="w-full h-7 rounded-lg border border-white/35 block"
                        style={{ background: bg.swatch }}
                      />
                      <span className="text-[9px] font-mono text-white/90 truncate w-full text-center">
                        {bg.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Profile Photo quick picker */}
            <div className="pt-3 border-t border-white/20 flex items-center gap-3">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="relative w-14 h-14 rounded-full overflow-hidden bg-black/45 border-2 border-white/85 flex items-center justify-center shrink-0 cursor-pointer group"
                title="Cambiar foto de perfil"
              >
                {photoUrl ? (
                  <img src={photoUrl} alt="Perfil TG" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-white" />
                )}
                <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Camera className="w-4 h-4 text-white" />
                </span>
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">
                  {displayName || `@${effectiveHandle}`}
                </div>
                <div className="text-xs font-mono text-white/80 truncate">{telegramShortLink}</div>
                <div className="text-[11px] text-white/65">
                  Toca el círculo para cambiar tu foto de perfil en LDtel.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Posts, Posts archivados & Añadir post con cámara */}
        <div className="rounded-3xl bg-black/35 backdrop-blur-md border border-white/30 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 bg-black/35 p-1 rounded-xl border border-white/25 text-xs font-mono">
              <button
                type="button"
                onClick={() => setPostsTab('active')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  postsTab === 'active'
                    ? 'bg-white text-slate-950 font-bold'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                Posts ({posts.filter((p) => !p.archived).length})
              </button>
              <button
                type="button"
                onClick={() => setPostsTab('archived')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors ${
                  postsTab === 'archived'
                    ? 'bg-white text-slate-950 font-bold'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Posts archivados ({posts.filter((p) => p.archived).length})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCapturedPostUrl('');
                  setCameraOpen((prev) => !prev);
                }}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-extrabold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Camera className="w-4 h-4" />
                <span>Añadir post con cámara</span>
              </button>
              <button
                type="button"
                onClick={() => postFileInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-black/40 hover:bg-black/60 border border-white/35 text-xs font-mono text-white flex items-center gap-1.5 cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Galería</span>
              </button>
              <input
                ref={postFileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePostFileSelected}
                className="hidden"
              />
            </div>
          </div>

          {/* Live Camera Capture */}
          {cameraOpen && (
            <div className="rounded-2xl bg-black/65 border border-white/35 overflow-hidden p-3 space-y-3">
              {cameraError ? (
                <p className="text-xs text-amber-200 font-mono">{cameraError}</p>
              ) : (
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full max-h-72 object-cover rounded-xl bg-black"
                />
              )}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleCaptureCameraFrame}
                  disabled={Boolean(cameraError)}
                  className="px-4 py-2 rounded-xl bg-white text-slate-950 font-bold text-xs font-mono cursor-pointer disabled:opacity-40"
                >
                  Tomar foto
                </button>
                <button
                  type="button"
                  onClick={() => setCameraFacing((f) => (f === 'user' ? 'environment' : 'user'))}
                  className="px-3 py-2 rounded-xl bg-black/55 border border-white/35 text-xs font-mono text-white flex items-center gap-1 cursor-pointer"
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  <span>Voltear</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCameraOpen(false)}
                  className="px-3 py-2 rounded-xl bg-rose-950/70 border border-rose-400/45 text-xs font-mono text-rose-100 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Captured post preview before publishing */}
          {capturedPostUrl && (
            <div className="rounded-2xl bg-black/55 border border-white/35 p-3 space-y-3">
              <img
                src={capturedPostUrl}
                alt="Vista previa del post"
                className="w-full max-h-72 object-contain rounded-xl bg-black"
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={postCaption}
                  onChange={(e) => setPostCaption(e.target.value)}
                  placeholder="Escribe un texto para tu post..."
                  className="flex-1 px-3 py-2 rounded-xl bg-black/55 border border-white/35 text-xs text-white placeholder-white/50 focus:outline-none focus:border-white"
                />
                <button
                  type="button"
                  onClick={handlePublishPost}
                  className="px-4 py-2 rounded-xl bg-white text-slate-950 font-extrabold text-xs font-mono cursor-pointer"
                >
                  Publicar post
                </button>
                <button
                  type="button"
                  onClick={() => setCapturedPostUrl('')}
                  className="px-3 py-2 rounded-xl bg-black/45 border border-white/30 text-xs font-mono text-white cursor-pointer"
                >
                  Descartar
                </button>
              </div>
            </div>
          )}

          {/* Posts grid */}
          {visiblePosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {visiblePosts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl overflow-hidden bg-black/45 border border-white/25 flex flex-col"
                >
                  <img
                    src={post.mediaUrl}
                    alt={post.caption}
                    className="w-full h-44 object-cover bg-black"
                  />
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-white leading-snug">{post.caption}</p>
                      <span className="text-[10px] font-mono text-white/60 block mt-1">
                        {post.createdAt}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-white/15">
                      <button
                        type="button"
                        onClick={() => handleToggleArchive(post.id)}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-mono text-white flex items-center gap-1 cursor-pointer"
                      >
                        {post.archived ? (
                          <>
                            <ArchiveRestore className="w-3 h-3" />
                            <span>Restaurar</span>
                          </>
                        ) : (
                          <>
                            <Archive className="w-3 h-3" />
                            <span>Archivar</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-950/70 text-white/70 hover:text-rose-200 cursor-pointer"
                        title="Eliminar post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-mono text-white/70 py-4 text-center">
              {postsTab === 'archived'
                ? 'No tienes posts archivados todavía.'
                : 'Aún no tienes posts publicados. Usa "Añadir post con cámara" para crear uno.'}
            </p>
          )}
        </div>

        {/* 4. Editar info · Tu información · Número de teléfono · t.me/scaner18 */}
        <div className="rounded-3xl bg-black/35 backdrop-blur-md border border-white/30 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold font-mono text-white">Tu información</h3>
              <p className="text-[11px] text-white/75">
                Nombre, descripción, número de teléfono y enlace directo de Telegram
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingInfo((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/40 text-xs font-mono font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editingInfo ? 'Listo' : 'Editar inf.'}</span>
            </button>
          </div>

          {!editingInfo ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-black/35 border border-white/20 space-y-1">
                <div className="text-[10px] font-mono text-white/60 uppercase">Tu información</div>
                <div className="font-bold text-white">{displayName || 'Sin nombre definido'}</div>
                <div className="text-white/80">{bio || 'Toca "Editar inf." para agregar tu descripción.'}</div>
              </div>

              <div className="p-3 rounded-2xl bg-black/35 border border-white/20 space-y-1">
                <div className="text-[10px] font-mono text-white/60 uppercase flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span>Número de teléfono</span>
                </div>
                <div className="font-mono text-white font-bold">
                  {phone || 'Sin número configurado'}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-black/35 border border-white/20 space-y-1">
                <div className="text-[10px] font-mono text-white/60 uppercase flex items-center gap-1">
                  <AtSign className="w-3 h-3" />
                  <span>Enlace Telegram</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono font-bold text-cyan-200 hover:underline truncate"
                  >
                    {telegramShortLink}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyText('info-tg', telegramUrl)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                    title="Copiar enlace"
                  >
                    {copiedId === 'info-tg' ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] font-mono text-white/85">Nombre visible</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Tu nombre en LDtel"
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/35 text-xs text-white placeholder-white/45 focus:outline-none focus:border-white"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-mono text-white/85 flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span>Número de teléfono</span>
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Tu número de Telegram"
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/35 text-xs font-mono text-white placeholder-white/45 focus:outline-none focus:border-white"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-mono text-white/85 flex items-center gap-1">
                  <AtSign className="w-3 h-3" />
                  <span>Usuario Telegram (genera el QR automático)</span>
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="scaner18"
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/35 text-xs font-mono text-white placeholder-white/45 focus:outline-none focus:border-white"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-mono text-white/85">Tu información / Bio</span>
                <input
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe tu cuenta o canal..."
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/35 text-xs text-white placeholder-white/45 focus:outline-none focus:border-white"
                />
              </label>
            </div>
          )}

          {/* Owner role toggle */}
          <div className="pt-2 border-t border-white/20 space-y-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isOwner}
                onChange={(e) => setIsOwner(e.target.checked)}
                className="mt-0.5 accent-white w-4 h-4 shrink-0"
              />
              <div className="text-xs">
                <div className="font-bold font-mono text-white flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-cyan-200" />
                  <span>Soy dueño de un canal o grupo</span>
                </div>
                <p className="text-[11px] text-white/75">
                  Habilita subir historias directamente a la pantalla QR de LDtel.
                </p>
              </div>
            </label>
            {isOwner && (
              <input
                type="text"
                value={ownedChannelHandle}
                onChange={(e) => setOwnedChannelHandle(e.target.value)}
                placeholder="@tu_canal_o_grupo"
                className="w-full sm:w-80 px-3 py-1.5 rounded-xl bg-black/45 border border-white/35 text-xs font-mono text-white placeholder-white/45 focus:outline-none focus:border-white"
              />
            )}
          </div>
        </div>

        {/* Permissions: Contacts & Location + 60-digit Encryption Reference */}
        <PermissionsSyncPanel
          channel="telegram"
          targetHandleOrPhone={effectiveHandle}
          onImportContacts={(picked: ImportedDeviceContact[]) => {
            const added: TelegramContactItem[] = picked.map((p, idx) => {
              const handle = cleanHandle(p.tel || p.name) || `contacto_${Date.now()}_${idx}`;
              return {
                id: `tg-dev-${Date.now()}-${idx}`,
                name: p.name,
                username: handle,
                about: p.tel ? `Tel: ${p.tel} · Importado` : 'Contacto importado del dispositivo',
              };
            });
            setContacts((prev) => [...added, ...prev]);
          }}
        />

        {/* 5. Bots & Separate Contacts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* My Telegram Bots */}
          <div className="rounded-3xl bg-black/35 backdrop-blur-md border border-white/30 p-5 space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Bot className="w-4 h-4 text-cyan-200" />
              <span>Mis Bots de Telegram ({bots.length})</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={newBotName}
                onChange={(e) => setNewBotName(e.target.value)}
                placeholder="Nombre del bot"
                className="px-3 py-2 rounded-xl bg-black/45 border border-white/30 text-xs text-white placeholder-white/45 focus:outline-none focus:border-white"
              />
              <input
                type="text"
                value={newBotUsername}
                onChange={(e) => setNewBotUsername(e.target.value)}
                placeholder="@usuario_del_bot"
                className="px-3 py-2 rounded-xl bg-black/45 border border-white/30 text-xs font-mono text-white placeholder-white/45 focus:outline-none focus:border-white"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newBotDesc}
                onChange={(e) => setNewBotDesc(e.target.value)}
                placeholder="Descripción o función del bot"
                className="flex-1 px-3 py-2 rounded-xl bg-black/45 border border-white/30 text-xs text-white placeholder-white/45 focus:outline-none focus:border-white"
              />
              <button
                type="button"
                onClick={handleAddBot}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs font-mono flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar</span>
              </button>
            </div>

            {bots.length > 0 ? (
              <div className="space-y-2">
                {bots.map((bot) => (
                  <div
                    key={bot.id}
                    className="p-2.5 rounded-xl bg-black/40 border border-white/25 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{bot.name}</div>
                      <div className="text-[11px] font-mono text-cyan-200 truncate">
                        @{bot.username}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {onOpenBotInLdtel && (
                        <button
                          type="button"
                          onClick={() => {
                            onOpenBotInLdtel(bot);
                            onClose();
                          }}
                          className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                          title="Abrir hilo en LDtel"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyText(bot.id, `https://t.me/${bot.username}`)}
                        className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                        title="Copiar enlace t.me"
                      >
                        {copiedId === bot.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <a
                        href={`https://t.me/${bot.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-cyan-200"
                        title="Abrir bot en Telegram"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setBots((prev) => prev.filter((b) => b.id !== bot.id))}
                        className="p-1.5 rounded-lg hover:bg-rose-950/60 text-white/70 hover:text-rose-200 cursor-pointer"
                        title="Eliminar bot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] font-mono text-white/65">
                Aún no has agregado tus bots de Telegram.
              </p>
            )}
          </div>

          {/* Separate Telegram Contacts */}
          <div className="rounded-3xl bg-black/35 backdrop-blur-md border border-white/30 p-5 space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-cyan-200" />
              <span>Contactos de Telegram ({contacts.length})</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newContactName}
                onChange={(e) => setNewContactName(e.target.value)}
                placeholder="Nombre"
                className="flex-1 px-3 py-2 rounded-xl bg-black/45 border border-white/30 text-xs text-white placeholder-white/45 focus:outline-none focus:border-white"
              />
              <input
                type="text"
                value={newContactUsername}
                onChange={(e) => setNewContactUsername(e.target.value)}
                placeholder="@usuario_telegram"
                className="flex-1 px-3 py-2 rounded-xl bg-black/45 border border-white/30 text-xs font-mono text-white placeholder-white/45 focus:outline-none focus:border-white"
              />
              <button
                type="button"
                onClick={handleAddContact}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs font-mono flex items-center justify-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar</span>
              </button>
            </div>

            {contacts.length > 0 ? (
              <div className="space-y-1.5">
                {contacts.map((ct) => (
                  <div
                    key={ct.id}
                    className="p-2.5 rounded-xl bg-black/40 border border-white/25 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-white">{ct.name}</span>{' '}
                      <span className="font-mono text-cyan-200 text-[11px]">@{ct.username}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setContacts((prev) => prev.filter((x) => x.id !== ct.id))}
                      className="p-1 text-white/70 hover:text-rose-200 cursor-pointer"
                      title="Eliminar contacto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] font-mono text-white/65">
                Contactos separados de Wesxapp (WhatsApp).
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
