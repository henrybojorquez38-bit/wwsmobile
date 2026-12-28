import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Search,
  Megaphone,
  Users,
  Bot,
  Pin,
  Eye,
  CheckCheck,
  ArrowLeft,
  Shield,
  Sparkles,
  Hash,
  MessageSquare,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  ExternalLink,
} from 'lucide-react';
import { MsndigitalAccount } from '../../types';
import {
  GiaStoryStudioModal,
  LdtelStory,
  STORY_EFFECT_STYLES,
  svgToSafeDataUrl,
} from './GiaStoryStudioModal';
import {
  LDTEL_NEON_BACKGROUNDS,
  TelegramBotItem,
  TelegramSyncModal,
  TelegramSyncProfile,
} from './TelegramSyncModal';
import { useTvCast } from '../shared/useTvCast';
import { TvCastButton, TvCastSyncBar } from '../shared/TvCastControls';

export interface ChaTLDChannel {
  id: string;
  name: string;
  handle: string;
  type: 'channel' | 'group' | 'bot' | 'contact';
  avatar: string;
  members: string;
  pinned?: string;
  description: string;
  verified?: boolean;
  unread?: number;
  isOwnedBot?: boolean;
  telegramUsername?: string;
}

interface ChaTLDMessage {
  id: string;
  senderName: string;
  senderHandle: string;
  isMe?: boolean;
  text: string;
  timestamp: string;
  views?: string;
  tag?: string;
}

export const CHATLD_CHANNELS: ChaTLDChannel[] = [];

const BOT_ANNOUNCEMENT_STORIES: LdtelStory[] = [];

const INITIAL_CHATLD_MESSAGES: Record<string, ChaTLDMessage[]> = {};

const LEGACY_DEMO_CHANNEL_IDS = new Set([
  'chatld-oficial',
  'sp-agent-rboot',
  'sxcaner-dc',
  'comunidad-wesxapp',
  'msn-bridge',
]);

const LEGACY_DEMO_MSG_IDS = new Set(['cld-1', 'rb-1', 'sx-1', 'cw-1', 'mb-1']);

const DEFAULT_TELEGRAM_PROFILE: TelegramSyncProfile = {
  phone: '',
  username: '',
  displayName: '',
  photoUrl: undefined,
  isOwner: false,
  ownedChannelHandle: '',
  bots: [],
  contacts: [],
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadRealLdtelMessages(): Record<string, ChaTLDMessage[]> {
  const saved = loadStored<Record<string, ChaTLDMessage[]>>('wesxapp_chatld_messages', {});
  const cleaned: Record<string, ChaTLDMessage[]> = {};
  for (const [channelId, thread] of Object.entries(saved)) {
    if (!Array.isArray(thread) || LEGACY_DEMO_CHANNEL_IDS.has(channelId)) continue;
    const realMsgs = thread.filter(
      (m) => !LEGACY_DEMO_MSG_IDS.has(m.id) && !m.id.startsWith('cld-b-')
    );
    if (realMsgs.length > 0) {
      cleaned[channelId] = realMsgs;
    }
  }
  return cleaned;
}

const AndroidWhiteIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
  </svg>
);

const Star4Point: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
  </svg>
);

const FLOATING_ANDROID_LOGOS: Array<{
  top: string;
  left: string;
  size: string;
  opacity: string;
  rot: string;
  dur: string;
  delay: string;
}> = [
  { top: '6%', left: '5%', size: 'w-8 h-8', opacity: 'opacity-15', rot: '-14deg', dur: '7.2s', delay: '0s' },
  { top: '12%', left: '28%', size: 'w-6 h-6', opacity: 'opacity-10', rot: '18deg', dur: '8.4s', delay: '0.7s' },
  { top: '8%', left: '58%', size: 'w-10 h-10', opacity: 'opacity-15', rot: '-8deg', dur: '9.1s', delay: '1.2s' },
  { top: '10%', left: '84%', size: 'w-7 h-7', opacity: 'opacity-20', rot: '12deg', dur: '6.8s', delay: '0.3s' },
  { top: '26%', left: '14%', size: 'w-11 h-11', opacity: 'opacity-10', rot: '22deg', dur: '8.8s', delay: '1.6s' },
  { top: '30%', left: '42%', size: 'w-6 h-6', opacity: 'opacity-15', rot: '-20deg', dur: '7.5s', delay: '0.5s' },
  { top: '25%', left: '74%', size: 'w-9 h-9', opacity: 'opacity-15', rot: '9deg', dur: '9.6s', delay: '1.9s' },
  { top: '38%', left: '90%', size: 'w-7 h-7', opacity: 'opacity-10', rot: '-16deg', dur: '6.9s', delay: '1.1s' },
  { top: '46%', left: '4%', size: 'w-9 h-9', opacity: 'opacity-20', rot: '11deg', dur: '8.2s', delay: '0.4s' },
  { top: '52%', left: '31%', size: 'w-8 h-8', opacity: 'opacity-10', rot: '-12deg', dur: '7.8s', delay: '2.1s' },
  { top: '48%', left: '63%', size: 'w-11 h-11', opacity: 'opacity-10', rot: '16deg', dur: '9.3s', delay: '0.9s' },
  { top: '62%', left: '82%', size: 'w-8 h-8', opacity: 'opacity-20', rot: '-18deg', dur: '7.1s', delay: '1.5s' },
  { top: '68%', left: '16%', size: 'w-7 h-7', opacity: 'opacity-15', rot: '6deg', dur: '8.6s', delay: '0.8s' },
  { top: '76%', left: '48%', size: 'w-9 h-9', opacity: 'opacity-15', rot: '-10deg', dur: '7.4s', delay: '1.8s' },
  { top: '82%', left: '7%', size: 'w-10 h-10', opacity: 'opacity-15', rot: '19deg', dur: '9.0s', delay: '0.2s' },
  { top: '84%', left: '74%', size: 'w-7 h-7', opacity: 'opacity-15', rot: '-15deg', dur: '6.7s', delay: '1.3s' },
  { top: '90%', left: '34%', size: 'w-6 h-6', opacity: 'opacity-10', rot: '14deg', dur: '8.1s', delay: '0.6s' },
  { top: '88%', left: '89%', size: 'w-9 h-9', opacity: 'opacity-20', rot: '-9deg', dur: '7.9s', delay: '2.3s' },
];

const QR_BADGE_CELLS: Array<[number, number]> = [
  [0, 3], [0, 5], [1, 4], [2, 3], [2, 5], [3, 0], [3, 2], [3, 4], [4, 1], [4, 4], [5, 0], [5, 3], [5, 5],
];

// Full-width safe QR 3D Story Playback Box with silver celestial aura & neon-blue telemetry
const QRSafeStoryBox: React.FC<{
  stories: LdtelStory[];
  onOpenStudio: () => void;
}> = ({ stories, onOpenStudio }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showCastPanel, setShowCastPanel] = useState(false);
  const storyVideoRef = useRef<HTMLVideoElement | null>(null);

  const safeIndex = stories.length > 0 ? currentIndex % stories.length : 0;
  const activeStory = stories[safeIndex];
  const isVideoStory = Boolean(activeStory?.mediaUrl && activeStory.mediaType === 'video');
  const cast = useTvCast(storyVideoRef, isVideoStory ? activeStory?.mediaUrl : undefined);

  useEffect(() => {
    if (!isPlaying || stories.length <= 1) return;
    if (isVideoStory && (cast.status === 'connected' || cast.status === 'connecting')) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % stories.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPlaying, stories.length, isVideoStory, cast.status]);

  const effectCss = activeStory?.effect ? STORY_EFFECT_STYLES[activeStory.effect].cssFilter : 'none';
  const safeStickerUrl = activeStory?.stickerSvg ? svgToSafeDataUrl(activeStory.stickerSvg) : '';

  return (
    <div className="w-full space-y-2.5 [perspective:1100px]">
      <div className="relative w-full rounded-3xl p-[2px] bg-gradient-to-r from-slate-100/90 via-cyan-300/90 to-slate-100/90 celestial-silver-aura">
        {/* Celestial stars on corners */}
        <Star4Point className="w-3.5 h-3.5 text-white absolute -top-2 -left-1.5 animate-star-twinkle pointer-events-none z-20" />
        <Star4Point className="w-3.5 h-3.5 text-slate-100 absolute -top-2 -right-1.5 animate-star-twinkle pointer-events-none z-20" />
        <Star4Point className="w-3 h-3 text-cyan-100 absolute -bottom-1.5 left-1/3 animate-star-twinkle pointer-events-none z-20" />

        <div className="relative w-full rounded-[22px] overflow-hidden bg-gradient-to-br from-[#021933]/96 via-[#032c57]/94 to-[#052344]/97 p-3.5 sm:p-4 space-y-3">
          {/* Energetic Neon Blue scanline */}
          <div className="absolute left-3 right-3 h-px bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent shadow-[0_0_10px_#00e5ff] animate-qr-scan pointer-events-none z-20" />

          {/* Corner brackets */}
          <span className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyan-300 rounded-tl-md shadow-[0_0_8px_#00e5ff] pointer-events-none" />
          <span className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyan-300 rounded-tr-md shadow-[0_0_8px_#00e5ff] pointer-events-none" />
          <span className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-cyan-300 rounded-bl-md shadow-[0_0_8px_#00e5ff] pointer-events-none" />
          <span className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-cyan-300 rounded-br-md shadow-[0_0_8px_#00e5ff] pointer-events-none" />

          {/* Top Bar: Safe story metadata + Mini QR emblem + Playback controls */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Compact neon-blue QR emblem */}
              <div className="w-10 h-10 rounded-xl bg-[#021428] border border-cyan-300/75 p-1 shrink-0 shadow-[0_0_12px_rgba(0,229,255,0.45)] flex items-center justify-center">
                <svg viewBox="0 0 60 60" className="w-full h-full" aria-hidden="true">
                  <rect x="2" y="2" width="16" height="16" rx="2" fill="none" stroke="#38bdf8" strokeWidth="3" />
                  <rect x="6.5" y="6.5" width="7" height="7" fill="#e0f2fe" />
                  <rect x="42" y="2" width="16" height="16" rx="2" fill="none" stroke="#38bdf8" strokeWidth="3" />
                  <rect x="46.5" y="6.5" width="7" height="7" fill="#e0f2fe" />
                  <rect x="2" y="42" width="16" height="16" rx="2" fill="none" stroke="#38bdf8" strokeWidth="3" />
                  <rect x="6.5" y="46.5" width="7" height="7" fill="#e0f2fe" />
                  {QR_BADGE_CELLS.map(([r, c]) => (
                    <rect key={`${r}-${c}`} x={c * 7 + 8} y={r * 7 + 8} width="5" height="5" rx="1" fill="#00e5ff" />
                  ))}
                </svg>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold font-mono text-white truncate">
                    {activeStory?.author || 'LDtel QR'}
                  </span>
                  {activeStory?.isBotAd ? (
                    <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-300/50 text-[9px] font-mono text-cyan-200 shrink-0">
                      Anuncio Bot
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-slate-100/20 border border-slate-100/50 text-[9px] font-mono text-slate-100 shrink-0">
                      Dueño
                    </span>
                  )}
                </div>
                <div className="text-[10px] font-mono text-sky-200/80 truncate">
                  {activeStory?.channelHandle || 'Reproducción segura'} · {activeStory?.createdAt || ''}
                </div>
              </div>
            </div>

            {/* Playback controls */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => (prev - 1 + stories.length) % stories.length)
                }
                className="p-1.5 rounded-lg bg-sky-900/70 hover:bg-sky-800 border border-slate-200/35 text-white cursor-pointer"
                title="Historia anterior"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="p-1.5 rounded-lg bg-sky-900/70 hover:bg-sky-800 border border-slate-200/35 text-cyan-200 cursor-pointer"
                title={isPlaying ? 'Pausar reproducción' : 'Reproducir historias'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => (prev + 1) % stories.length)}
                className="p-1.5 rounded-lg bg-sky-900/70 hover:bg-sky-800 border border-slate-200/35 text-white cursor-pointer"
                title="Siguiente historia"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Safe Story Display Area */}
          {activeStory ? (
            <div className="relative z-10 rounded-2xl bg-[#011124]/85 border border-cyan-400/30 p-3 min-h-[120px] flex flex-col justify-center gap-2.5 overflow-hidden">
              {(activeStory.imageUrl || safeStickerUrl) && (
                <div className="relative rounded-xl overflow-hidden bg-black/50 flex items-center justify-center max-h-48">
                  {activeStory.imageUrl && (
                    <img
                      src={activeStory.imageUrl}
                      alt={activeStory.caption}
                      className="w-full max-h-48 object-contain"
                      style={{ filter: effectCss }}
                    />
                  )}
                  {safeStickerUrl && (
                    <img
                      src={safeStickerUrl}
                      alt="Sticker"
                      className={`${
                        activeStory.imageUrl
                          ? 'absolute bottom-2 right-2 w-16 h-16'
                          : 'w-24 h-24 my-2'
                      } object-contain`}
                    />
                  )}
                  {activeStory.memeTopText && (
                    <div className="absolute top-1.5 left-2 right-2 text-center text-xs font-black uppercase text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                      {activeStory.memeTopText}
                    </div>
                  )}
                  {activeStory.memeBottomText && (
                    <div className="absolute bottom-1.5 left-2 right-2 text-center text-xs font-black uppercase text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                      {activeStory.memeBottomText}
                    </div>
                  )}
                </div>
              )}

              {activeStory.mediaUrl && activeStory.mediaType === 'video' && (
                <div className="space-y-2">
                  <video
                    ref={storyVideoRef}
                    src={activeStory.mediaUrl}
                    controls
                    playsInline
                    className="w-full max-h-48 rounded-xl bg-black"
                  />
                  <div className="flex items-center justify-end">
                    <TvCastButton
                      cast={cast}
                      compact
                      onClickExtra={() => setShowCastPanel(true)}
                    />
                  </div>
                  {(showCastPanel ||
                    cast.status === 'connected' ||
                    cast.status === 'connecting' ||
                    Boolean(cast.errorNotice)) && (
                    <TvCastSyncBar cast={cast} hasVideo={true} compact />
                  )}
                </div>
              )}

              {activeStory.mediaUrl && activeStory.mediaType === 'audio' && (
                <div className="p-2 rounded-xl bg-sky-950/75 border border-cyan-300/35 space-y-1">
                  <div className="text-[10px] font-mono text-cyan-200 truncate">
                    🎵 {activeStory.mediaName || 'Audio de historia'}
                  </div>
                  <audio src={activeStory.mediaUrl} controls className="w-full h-8" />
                </div>
              )}

              <p className="text-xs sm:text-sm text-sky-50 leading-relaxed text-center px-1">
                {activeStory.caption}
              </p>

              {/* Progress dots */}
              {stories.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 pt-0.5">
                  {stories.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === safeIndex
                          ? 'w-6 bg-cyan-300 shadow-[0_0_8px_#00e5ff]'
                          : 'w-2 bg-slate-400/45 hover:bg-slate-200/80'
                      }`}
                      aria-label={`Ver historia ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="relative z-10 rounded-2xl bg-[#011124]/85 border border-cyan-400/25 p-4 text-center space-y-1.5">
              <div className="text-xs font-mono font-bold text-slate-100">
                Aún no hay historias publicadas en LDtel
              </div>
              <p className="text-[11px] font-mono text-sky-200/75">
                Las historias reales que publiques aparecen aquí. Toca &ldquo;Toca el QR&rdquo; para crear una.
              </p>
            </div>
          )}

          {/* Dedicated button to enter Story Studio: "Toca el QR" */}
          <div className="relative z-10 flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[10px] font-mono text-cyan-200/80 flex items-center gap-1">
              <Shield className="w-3 h-3 text-cyan-300" />
              <span>
                {stories.length > 0
                  ? `Reproducción segura · ${safeIndex + 1}/${stories.length}`
                  : 'Cuadro QR listo para tus historias'}
              </span>
            </span>

            <button
              type="button"
              onClick={onOpenStudio}
              className="px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-slate-100 hover:brightness-105 text-sky-950 font-extrabold text-[11px] font-mono flex items-center gap-1.5 cursor-pointer shadow-[0_0_16px_rgba(0,229,255,0.45)] transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Toca el QR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ChaTLDViewProps {
  account: MsndigitalAccount;
  onGoToEntryChat?: () => void;
  initialChannelId?: string | null;
  initialSearchQuery?: string;
}

export const ChaTLDView: React.FC<ChaTLDViewProps> = ({
  account,
  onGoToEntryChat,
  initialChannelId,
  initialSearchQuery,
}) => {
  const [telegramProfile, setTelegramProfile] = useState<TelegramSyncProfile>(() =>
    loadStored<TelegramSyncProfile>('wesxapp_ldtel_telegram_profile', DEFAULT_TELEGRAM_PROFILE)
  );
  const [isTgSyncOpen, setIsTgSyncOpen] = useState<boolean>(false);

  const [activeId, setActiveId] = useState<string>(initialChannelId || '');
  const [filterType, setFilterType] = useState<'all' | 'contact' | 'bot' | 'group' | 'channel'>('all');
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery || '');
  const [inputText, setInputText] = useState('');
  const [isThreadOpen, setIsThreadOpen] = useState<boolean>(Boolean(initialChannelId));
  const [isAndroidMenuOpen, setIsAndroidMenuOpen] = useState<boolean>(false);
  const [isStoryStudioOpen, setIsStoryStudioOpen] = useState<boolean>(false);

  const [customGroupsChannels, setCustomGroupsChannels] = useState<ChaTLDChannel[]>(() =>
    loadStored<ChaTLDChannel[]>('wesxapp_ldtel_custom_channels', [])
  );
  const [showCreateRoomForm, setShowCreateRoomForm] = useState(false);
  const [newRoomType, setNewRoomType] = useState<'group' | 'channel'>('group');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomHandle, setNewRoomHandle] = useState('');

  const [userStories, setUserStories] = useState<LdtelStory[]>(() =>
    loadStored<LdtelStory[]>('wesxapp_ldtel_stories', [])
  );
  const [messages, setMessages] = useState<Record<string, ChaTLDMessage[]>>(loadRealLdtelMessages);

  const androidMenuRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('wesxapp_ldtel_telegram_profile', JSON.stringify(telegramProfile));
    } catch {
      // ignore storage errors
    }
  }, [telegramProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('wesxapp_ldtel_custom_channels', JSON.stringify(customGroupsChannels));
    } catch {
      // ignore storage errors
    }
  }, [customGroupsChannels]);

  useEffect(() => {
    try {
      localStorage.setItem('wesxapp_ldtel_stories', JSON.stringify(userStories));
    } catch {
      // ignore storage errors
    }
  }, [userStories]);

  useEffect(() => {
    try {
      localStorage.setItem('wesxapp_chatld_messages', JSON.stringify(messages));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (androidMenuRef.current && !androidMenuRef.current.contains(e.target as Node)) {
        setIsAndroidMenuOpen(false);
      }
    };
    if (isAndroidMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isAndroidMenuOpen]);

  useEffect(() => {
    if (initialChannelId) {
      setActiveId(initialChannelId);
      setIsThreadOpen(true);
    } else {
      setIsThreadOpen(false);
    }
  }, [initialChannelId]);

  useEffect(() => {
    if (typeof initialSearchQuery === 'string') {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  useEffect(() => {
    if (isThreadOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeId, messages, isThreadOpen]);

  // Build unified LDtel channels from real user data only (zero demo/seed items)
  const ownBotChannels: ChaTLDChannel[] = telegramProfile.bots.map((b) => ({
    id: b.id,
    name: b.name,
    handle: `@${b.username}`,
    type: 'bot',
    avatar: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23032c57"/><text x="50" y="58" font-size="28" font-family="monospace" font-weight="bold" fill="%2338bdf8" text-anchor="middle">BOT</text></svg>',
    members: 'Tu bot · Telegram',
    description: b.description || 'Bot propio sincronizado con Telegram',
    isOwnedBot: true,
    telegramUsername: b.username,
  }));

  const telegramContactChannels: ChaTLDChannel[] = telegramProfile.contacts.map((c) => ({
    id: c.id,
    name: c.name,
    handle: `@${c.username}`,
    type: 'contact',
    avatar: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23075985"/><text x="50" y="58" font-size="30" font-family="monospace" font-weight="bold" fill="%23e0f2fe" text-anchor="middle">TG</text></svg>',
    members: 'Contacto Telegram',
    description: c.about || 'Contacto separado de Wesxapp',
    telegramUsername: c.username,
  }));

  const channels: ChaTLDChannel[] = [
    ...telegramContactChannels,
    ...ownBotChannels,
    ...customGroupsChannels,
  ];

  const activeChannel = channels.find((c) => c.id === activeId) || channels[0] || null;
  const activeMessages = activeChannel ? messages[activeChannel.id] || [] : [];

  const allVisibleStories: LdtelStory[] = [...userStories];

  const handleSelectChannel = (id: string) => {
    setActiveId(id);
    setIsThreadOpen(true);
  };

  const handleOpenOwnedBot = (bot: TelegramBotItem) => {
    setActiveId(bot.id);
    setIsThreadOpen(true);
  };

  const handleCreateCustomRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newRoomName.trim();
    const cleanHandle = newRoomHandle.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '');
    if (!name) return;
    const roomId = `ld-${newRoomType}-${Date.now()}`;
    const room: ChaTLDChannel = {
      id: roomId,
      name,
      handle: cleanHandle ? `@${cleanHandle}` : `@${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      type: newRoomType,
      avatar: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23032c57"/><text x="50" y="58" font-size="30" font-family="monospace" font-weight="bold" fill="%2338bdf8" text-anchor="middle">${newRoomType === 'channel' ? 'CN' : 'GR'}</text></svg>`,
      members: newRoomType === 'channel' ? 'Canal propio' : 'Grupo propio',
      description: newRoomType === 'channel' ? 'Canal creado en LDtel' : 'Grupo creado en LDtel',
      telegramUsername: cleanHandle || undefined,
    };
    setCustomGroupsChannels((prev) => [room, ...prev]);
    setNewRoomName('');
    setNewRoomHandle('');
    setShowCreateRoomForm(false);
    setActiveId(roomId);
    setIsThreadOpen(true);
  };

  const handleSend = () => {
    if (!inputText.trim() || !activeChannel) return;
    const text = inputText.trim();
    const targetId = activeChannel.id;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const senderDisplay =
      telegramProfile.displayName ||
      telegramProfile.username ||
      (account.aiHandleConfirmed ? account.aiHandle : 'Tú');
    const senderHandle = telegramProfile.username
      ? `@${telegramProfile.username}`
      : account.aiHandleConfirmed
      ? `@${account.aiHandle}`
      : '@usuario_ldtel';

    const newMsg: ChaTLDMessage = {
      id: `cld-u-${Date.now()}`,
      senderName: senderDisplay,
      senderHandle,
      isMe: true,
      text,
      timestamp: now,
    };

    setMessages((prev) => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), newMsg],
    }));
    setInputText('');
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesQuery = (c: ChaTLDChannel) =>
    !normalizedQuery ||
    c.name.toLowerCase().includes(normalizedQuery) ||
    c.handle.toLowerCase().includes(normalizedQuery) ||
    c.description.toLowerCase().includes(normalizedQuery);

  const ldtelContacts = channels.filter((c) => c.type === 'contact' && matchesQuery(c));
  const ldtelBots = channels.filter((c) => c.type === 'bot' && matchesQuery(c));
  const ldtelGroups = channels.filter((c) => c.type === 'group' && matchesQuery(c));
  const ldtelChannels = channels.filter((c) => c.type === 'channel' && matchesQuery(c));

  const renderTypeIcon = (type: ChaTLDChannel['type'], className = 'w-4 h-4 text-slate-200') => {
    if (type === 'contact') return <User className={className} />;
    if (type === 'channel') return <Megaphone className={className} />;
    if (type === 'bot') return <Bot className={className} />;
    return <Users className={className} />;
  };

  const renderChannelRow = (ch: ChaTLDChannel) => {
    const thread = messages[ch.id] || [];
    const last = thread[thread.length - 1];

    return (
      <div
        key={ch.id}
        className="w-full p-3 rounded-2xl bg-sky-400/15 hover:bg-sky-300/25 border border-slate-200/45 hover:border-white flex items-center gap-3 transition-all"
      >
        <button
          type="button"
          onClick={() => handleSelectChannel(ch.id)}
          className="flex-1 flex items-center gap-3 text-left min-w-0 cursor-pointer"
        >
          <div className="relative w-11 h-11 shrink-0">
            <img
              src={ch.avatar}
              alt={ch.name}
              className="w-full h-full rounded-full object-cover border border-slate-200/80 bg-sky-950"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-sky-900 border border-slate-200/75 flex items-center justify-center">
              {renderTypeIcon(ch.type, 'w-2.5 h-2.5 text-slate-100')}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold text-white truncate flex items-center gap-1.5">
                <span className="truncate">{ch.name}</span>
                {ch.verified && <Sparkles className="w-3.5 h-3.5 text-slate-100 shrink-0" />}
                {ch.isOwnedBot && (
                  <span className="px-1.5 py-0.5 rounded bg-cyan-400/25 border border-cyan-300/60 text-[9px] font-mono text-cyan-100 shrink-0">
                    Tuyo · TG
                  </span>
                )}
              </span>
              <span className="text-[10px] font-mono text-slate-100/80 shrink-0">
                {last?.timestamp || 'Hoy'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 mt-0.5">
              <p className="text-[11px] text-slate-100/85 truncate">
                {ch.handle} · {ch.members}
              </p>
              {renderTypeIcon(ch.type, 'w-4 h-4 text-slate-200/85 shrink-0')}
            </div>
          </div>
        </button>

        {ch.telegramUsername && (
          <a
            href={`https://t.me/${ch.telegramUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl bg-sky-900/65 hover:bg-cyan-400/30 border border-slate-200/45 text-cyan-200 shrink-0"
            title={`Abrir @${ch.telegramUsername} en Telegram`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    );
  };

  const activeLdtelBg =
    LDTEL_NEON_BACKGROUNDS.find((bg) => bg.id === telegramProfile.neonBgId) ||
    LDTEL_NEON_BACKGROUNDS[0];

  return (
    <div
      className={`relative w-full max-w-3xl mx-auto h-[740px] max-h-[85vh] rounded-3xl overflow-hidden ${activeLdtelBg.containerClass} border-2 border-slate-200/85 shadow-[0_0_40px_rgba(56,189,248,0.4),inset_0_1px_0_rgba(241,245,249,0.55)] text-white flex flex-col font-sans transition-colors duration-300`}
    >
      {/* Fondo de logos de Android blancos flotando */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
        {FLOATING_ANDROID_LOGOS.map((item, idx) => (
          <div
            key={idx}
            className={`absolute ${item.opacity} text-white animate-float-android`}
            style={
              {
                top: item.top,
                left: item.left,
                '--android-rot': item.rot,
                '--android-dur': item.dur,
                '--android-delay': item.delay,
              } as React.CSSProperties
            }
          >
            <AndroidWhiteIcon className={item.size} />
          </div>
        ))}
      </div>

      {/* Header: Círculo Android blanco (menú desplegable) + buscador semi-invisible + Botón Ajustes Telegram con foto y @usuario */}
      <div className="relative z-30 px-3.5 sm:px-5 py-3 border-b border-slate-200/45 bg-sky-400/15 backdrop-blur-sm flex items-center gap-2.5 shrink-0">
        <div className="relative shrink-0" ref={androidMenuRef}>
          <button
            type="button"
            onClick={() => setIsAndroidMenuOpen((prev) => !prev)}
            className={`w-10 h-10 rounded-full bg-sky-400/40 hover:bg-sky-300/50 border-2 flex items-center justify-center cursor-pointer transition-all ${
              isAndroidMenuOpen
                ? 'border-white shadow-[0_0_18px_rgba(255,255,255,0.75)] scale-105'
                : 'border-slate-100/90 shadow-[0_0_12px_rgba(226,232,240,0.4)] hover:scale-105'
            }`}
            title="Abrir menú (Todo, Contactos, Grupos, Bots, Canales)"
            aria-label="Abrir categorías de LDtel"
            aria-expanded={isAndroidMenuOpen}
          >
            <AndroidWhiteIcon className="w-5 h-5 text-white" />
          </button>

          {isAndroidMenuOpen && (
            <div className="absolute left-0 top-full mt-2 w-52 rounded-2xl bg-sky-900/95 backdrop-blur-xl border-2 border-slate-200/80 shadow-[0_12px_36px_rgba(0,0,0,0.45),0_0_20px_rgba(226,232,240,0.3)] p-2 space-y-1 z-50">
              {[
                { id: 'all', label: 'Todo', icon: Sparkles },
                { id: 'contact', label: 'Contactos', icon: User },
                { id: 'group', label: 'Grupos', icon: Users },
                { id: 'bot', label: 'Bots', icon: Bot },
                { id: 'channel', label: 'Canales', icon: Megaphone },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = filterType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setFilterType(tab.id as typeof filterType);
                      setIsThreadOpen(false);
                      setIsAndroidMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2.5 transition-all cursor-pointer border ${
                      active
                        ? 'bg-slate-100 text-sky-950 border-white font-bold shadow-sm'
                        : 'bg-transparent text-slate-100 border-transparent hover:bg-sky-700/60 hover:border-slate-200/40'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-sky-800' : 'text-slate-200'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}

              {onGoToEntryChat && (
                <>
                  <div className="my-1 border-t border-slate-200/30" />
                  <button
                    type="button"
                    onClick={() => {
                      setIsAndroidMenuOpen(false);
                      onGoToEntryChat();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2.5 text-slate-100 hover:bg-sky-700/60 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-slate-200" />
                    <span>Volver a wex</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Título + buscador semi-invisible */}
        <div className="flex-1 min-w-0 flex items-center gap-2">
          {isThreadOpen && (
            <button
              type="button"
              onClick={() => setIsThreadOpen(false)}
              className="p-1.5 rounded-full bg-sky-700/45 hover:bg-sky-700/80 border border-slate-200/50 text-white cursor-pointer shrink-0"
              title="Volver al directorio LDtel"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <h2 className="text-sm font-extrabold text-white font-mono tracking-wide shrink-0 truncate max-w-[110px] sm:max-w-[150px]">
            {isThreadOpen && activeChannel ? activeChannel.name : 'LDtel'}
          </h2>

          <div className="relative flex-1 min-w-[90px]">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (isThreadOpen) setIsThreadOpen(false);
              }}
              placeholder="Usuarios y bots"
              aria-label="Buscar usuarios y bots en LDtel"
              className="w-full pl-8 pr-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 focus:bg-sky-900/45 border border-slate-200/35 focus:border-white/75 text-xs font-mono text-white/90 placeholder-white/35 focus:outline-none transition-all"
            />
          </div>
        </div>

        {/* Botón Ajustes de sincronización con Telegram (foto + @usuario) */}
        <button
          type="button"
          onClick={() => setIsTgSyncOpen(true)}
          className="px-2.5 py-1.5 rounded-full bg-sky-900/55 hover:bg-sky-900/85 border border-slate-100/65 text-xs font-mono text-white flex items-center gap-1.5 shrink-0 cursor-pointer shadow-[0_0_12px_rgba(56,189,248,0.28)] max-w-[140px]"
          title="Ajustes de sincronización con Telegram (teléfono, usuario, foto y tus bots)"
        >
          {telegramProfile.photoUrl ? (
            <img
              src={telegramProfile.photoUrl}
              alt="TG"
              className="w-5 h-5 rounded-full object-cover border border-slate-100 shrink-0"
            />
          ) : (
            <Settings className="w-4 h-4 text-slate-100 shrink-0" />
          )}
          <span className="truncate hidden sm:inline">
            {telegramProfile.username ? `@${telegramProfile.username}` : 'Ajustes TG'}
          </span>
        </button>
      </div>

      {!isThreadOpen || !activeChannel ? (
        <div className="relative z-10 flex-1 flex flex-col min-h-0 overflow-y-auto px-3.5 sm:px-5 py-4 space-y-5">
          {/* Cuadro QR 3D de ancho completo para reproducción segura de historias */}
          <QRSafeStoryBox
            stories={allVisibleStories}
            onOpenStudio={() => setIsStoryStudioOpen(true)}
          />

          {/* Botones rápidos para crear/agregar en LDtel cuando no hay nada o en cualquier momento */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sky-950/55 border border-slate-200/35 px-3.5 py-2.5">
            <span className="text-[11px] font-mono text-sky-100">
              Solo contactos, bots, grupos y canales reales agregados por ti
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsTgSyncOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-sky-950 font-mono font-bold text-[11px] cursor-pointer"
              >
                + Agregar contacto / bot
              </button>
              <button
                type="button"
                onClick={() => setShowCreateRoomForm((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-sky-800/80 hover:bg-sky-700 border border-slate-200/45 text-white font-mono font-bold text-[11px] cursor-pointer"
              >
                + Crear grupo / canal
              </button>
            </div>
          </div>

          {showCreateRoomForm && (
            <form
              onSubmit={handleCreateCustomRoom}
              className="rounded-2xl bg-sky-950/80 border border-cyan-300/50 p-3.5 space-y-2.5 text-xs font-mono"
            >
              <div className="flex items-center gap-2">
                {(['group', 'channel'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNewRoomType(t)}
                    className={`px-3 py-1 rounded-lg border cursor-pointer ${
                      newRoomType === t
                        ? 'bg-cyan-400 text-sky-950 border-white font-bold'
                        : 'bg-black/40 text-sky-200 border-sky-400/35'
                    }`}
                  >
                    {t === 'group' ? 'Grupo' : 'Canal'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder={newRoomType === 'group' ? 'Nombre del grupo' : 'Nombre del canal'}
                  className="px-3 py-2 rounded-xl bg-black/50 border border-slate-200/35 text-white focus:outline-none focus:border-cyan-300"
                />
                <input
                  type="text"
                  value={newRoomHandle}
                  onChange={(e) => setNewRoomHandle(e.target.value)}
                  placeholder="@alias (opcional)"
                  className="px-3 py-2 rounded-xl bg-black/50 border border-slate-200/35 text-white focus:outline-none focus:border-cyan-300"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateRoomForm(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!newRoomName.trim()}
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 text-sky-950 font-bold cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          )}

          {/* Lista categorizada LDtel (separada de Wesxapp) */}
          <div className="space-y-5 pb-2">
            {(filterType === 'all' || filterType === 'contact') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-slate-100 pb-1 border-b border-slate-200/40">
                  <span className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-200" />
                    <span>Contactos Telegram ({ldtelContacts.length})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsTgSyncOpen(true)}
                    className="text-[10px] normal-case text-cyan-200 hover:text-white underline cursor-pointer"
                  >
                    + Agregar
                  </button>
                </div>
                {ldtelContacts.length > 0 ? (
                  <div className="space-y-2">{ldtelContacts.map(renderChannelRow)}</div>
                ) : (
                  <p className="text-[11px] text-slate-100/75 font-mono">
                    Aún no has agregado contactos de Telegram en LDtel. Toca{' '}
                    <button
                      type="button"
                      onClick={() => setIsTgSyncOpen(true)}
                      className="underline text-cyan-200 cursor-pointer"
                    >
                      Ajustes TG
                    </button>{' '}
                    para agregar o importar los tuyos.
                  </p>
                )}
              </div>
            )}

            {(filterType === 'all' || filterType === 'bot') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-slate-100 pb-1 border-b border-slate-200/40">
                  <span className="flex items-center gap-2">
                    <Bot className="w-3.5 h-3.5 text-slate-200" />
                    <span>Bots ({ldtelBots.length})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsTgSyncOpen(true)}
                    className="text-[10px] normal-case text-cyan-200 hover:text-white underline cursor-pointer"
                  >
                    + Mis bots TG
                  </button>
                </div>
                {ldtelBots.length > 0 ? (
                  <div className="space-y-2">{ldtelBots.map(renderChannelRow)}</div>
                ) : (
                  <p className="text-[11px] text-slate-100/75 font-mono">
                    Aún no has agregado bots propios de Telegram.
                  </p>
                )}
              </div>
            )}

            {(filterType === 'all' || filterType === 'group') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-slate-100 pb-1 border-b border-slate-200/40">
                  <span className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-slate-200" />
                    <span>Grupos ({ldtelGroups.length})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNewRoomType('group');
                      setShowCreateRoomForm(true);
                    }}
                    className="text-[10px] normal-case text-cyan-200 hover:text-white underline cursor-pointer"
                  >
                    + Crear grupo
                  </button>
                </div>
                {ldtelGroups.length > 0 ? (
                  <div className="space-y-2">{ldtelGroups.map(renderChannelRow)}</div>
                ) : (
                  <p className="text-[11px] text-slate-100/75 font-mono">Aún no tienes grupos en LDtel.</p>
                )}
              </div>
            )}

            {(filterType === 'all' || filterType === 'channel') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-slate-100 pb-1 border-b border-slate-200/40">
                  <span className="flex items-center gap-2">
                    <Megaphone className="w-3.5 h-3.5 text-slate-200" />
                    <span>Canales ({ldtelChannels.length})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNewRoomType('channel');
                      setShowCreateRoomForm(true);
                    }}
                    className="text-[10px] normal-case text-cyan-200 hover:text-white underline cursor-pointer"
                  >
                    + Crear canal
                  </button>
                </div>
                {ldtelChannels.length > 0 ? (
                  <div className="space-y-2">{ldtelChannels.map(renderChannelRow)}</div>
                ) : (
                  <p className="text-[11px] text-slate-100/75 font-mono">Aún no tienes canales en LDtel.</p>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Hilo interno de LDtel */
        <div className="relative z-10 flex-1 flex flex-col min-h-0 bg-sky-950/50">
          <div className="px-4 py-2 bg-sky-900/50 border-b border-slate-200/35 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-100 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {activeChannel.pinned ? (
                <>
                  <Pin className="w-3.5 h-3.5 text-slate-200 shrink-0" />
                  <span className="truncate">{activeChannel.pinned}</span>
                </>
              ) : (
                <>
                  <Hash className="w-3.5 h-3.5 text-slate-200 shrink-0" />
                  <span className="truncate">{activeChannel.description}</span>
                </>
              )}
            </div>
            {activeChannel.telegramUsername ? (
              <a
                href={`https://t.me/${activeChannel.telegramUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/60 text-[10px] text-cyan-100 shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
                <span>t.me/{activeChannel.telegramUsername}</span>
              </a>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-800/60 border border-slate-200/45 text-[10px] shrink-0">
                <Shield className="w-3 h-3 text-slate-200" />
                <span>LDtel interno</span>
              </span>
            )}
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {activeMessages.length === 0 ? (
              <div className="py-12 text-center text-xs font-mono text-sky-200/75">
                Aún no hay mensajes en {activeChannel.name}. Escribe abajo para guardar tu mensaje en la app.
              </div>
            ) : (
              activeMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] md:max-w-[75%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-md border ${
                      msg.isMe
                        ? 'bg-slate-100 text-sky-950 border-white rounded-tr-sm'
                        : 'bg-sky-900/80 text-white border-slate-200/40 rounded-tl-sm'
                    }`}
                  >
                    {!msg.isMe && (
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-slate-100 font-mono">
                          {msg.senderName}
                        </span>
                        {msg.tag && (
                          <span className="px-1.5 py-0.5 rounded bg-sky-700/70 border border-slate-200/50 text-[9px] font-mono text-white">
                            {msg.tag}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="whitespace-pre-wrap">{msg.text}</div>

                    <div
                      className={`flex items-center justify-end gap-2 mt-1.5 text-[10px] font-mono ${
                        msg.isMe ? 'text-sky-800/80' : 'text-slate-200/80'
                      }`}
                    >
                      {msg.views && (
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {msg.views}
                        </span>
                      )}
                      <span>{msg.timestamp}</span>
                      {msg.isMe && <CheckCheck className="w-3.5 h-3.5 text-sky-700" />}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>

          <div className="p-3 bg-sky-900/65 border-t border-slate-200/40 flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={`Escribir en ${activeChannel.name}...`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-sky-950/75 border border-slate-200/55 text-xs text-white placeholder-slate-200/70 focus:outline-none focus:border-white"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={!inputText.trim()}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-white disabled:opacity-40 text-sky-900 font-bold text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer shadow"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal de Ajustes de sincronización con Telegram */}
      <TelegramSyncModal
        isOpen={isTgSyncOpen}
        onClose={() => setIsTgSyncOpen(false)}
        profile={telegramProfile}
        onSaveProfile={setTelegramProfile}
        onOpenBotInLdtel={handleOpenOwnedBot}
      />

      {/* Estudio IA de Historias (solo dueños suben al cuadro QR) */}
      <GiaStoryStudioModal
        isOpen={isStoryStudioOpen}
        onClose={() => setIsStoryStudioOpen(false)}
        authorName={
          telegramProfile.displayName ||
          (telegramProfile.username ? `@${telegramProfile.username}` : '') ||
          (account.aiHandleConfirmed ? account.aiHandle : 'Dueño de canal')
        }
        isOwner={telegramProfile.isOwner}
        ownedChannelHandle={telegramProfile.ownedChannelHandle}
        onOpenTelegramSync={() => setIsTgSyncOpen(true)}
        stories={userStories}
        onPublishStory={(story) => setUserStories((prev) => [story, ...prev])}
        onDeleteStory={(storyId) => setUserStories((prev) => prev.filter((s) => s.id !== storyId))}
      />
    </div>
  );
};
