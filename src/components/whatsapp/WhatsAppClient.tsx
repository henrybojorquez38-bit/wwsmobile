import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Phone,
  Video,
  Paperclip,
  Smile,
  Send,
  CheckCheck,
  Sparkles,
  Bot,
  ExternalLink,
  Volume2,
  ArrowLeft,
  UserPlus,
  ChevronDown,
  ChevronUp,
  MessageSquarePlus,
  MessageSquare,
  Cpu,
  Users,
  MoreVertical,
  BellOff,
  Bell,
  Clock,
  Palette,
  FolderOpen,
  UserCheck,
  Square,
  X,
  Download,
  FileText,
  AlertTriangle,
  Copy,
  Check,
  Star,
  ShieldAlert,
  Ban,
} from 'lucide-react';
import { ChatContact, ChatMessage, IdentityConfig, MemoryEntry, SoulDirective } from '../../types';
import { DirectChatModal } from './DirectChatModal';
import { StatusViewerModal } from './StatusViewerModal';
import { CallEndedInfo, CallModal } from './CallModal';
import { WexCallHistoryPanel } from './WexCallHistoryPanel';
import {
  MediaVisibilityOption,
  WexContactAvatar,
  WexContactCircleModal,
  WexContactListEntry,
  WexContactReport,
} from './WexContactCircleModal';
import {
  CHAT_BG_STYLES,
  ChatBgStyleId,
  DisappearingOption,
  EmoticonAndToolsTray,
  WexThreeDotsModal,
} from './WexChatTools';
import {
  ContactLongPressActionModal,
  LongPressHoldButton,
} from './ContactLongPressActionModal';
import {
  WexCallRecord,
  WexMemorySettings,
  loadWexCallHistory,
  loadWexMemorySettings,
  optimizeWexRamCache,
  saveWexCallHistory,
  saveWexMemorySettings,
  warmWexRamCache,
} from '../../utils/wexMemoryEngine';
import {
  formatBytesLabel,
  saveWexMediaBlob,
  useWexMediaUrl,
} from '../../utils/wexMediaStorage';
import { GoogleContactsSyncControl } from '../shared/GoogleContactsSyncButton';
import {
  getCachedSyncedContacts,
  subscribeSyncedContacts,
  SyncedGoogleContact,
} from '../../utils/googleContactsSync';

const WexMessageBubbleContent: React.FC<{ msg: ChatMessage }> = ({ msg }) => {
  const stickerSrc = useWexMediaUrl(msg.stickerUrl);
  const gifSrc = useWexMediaUrl(msg.gifUrl);
  const imageSrc = useWexMediaUrl(msg.imageUrl);
  const videoSrc = useWexMediaUrl(msg.videoUrl);
  const audioSrc = useWexMediaUrl(msg.audioUrl);
  const fileSrc = useWexMediaUrl(msg.fileAttachment?.dataUrl);

  return (
    <>
      {msg.stickerUrl && stickerSrc && (
        <div className="mb-1.5">
          <img
            src={stickerSrc}
            alt="Sticker"
            className="w-32 h-32 object-contain rounded-xl"
          />
        </div>
      )}

      {msg.gifUrl && (
        <div className="mb-2 rounded-lg overflow-hidden border border-emerald-500/30">
          {gifSrc ? (
            <img
              src={gifSrc}
              alt="GIF"
              className="w-full max-h-56 object-contain bg-neutral-950"
            />
          ) : (
            <div className="w-48 h-28 bg-neutral-950 animate-pulse flex items-center justify-center text-[11px] font-mono text-neutral-400">
              Cargando GIF...
            </div>
          )}
        </div>
      )}

      {msg.imageUrl && (
        <div className="mb-2 rounded-lg overflow-hidden border border-emerald-500/30">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt="Media"
              className="w-full max-h-56 object-contain bg-neutral-950"
            />
          ) : (
            <div className="w-48 h-28 bg-neutral-950 animate-pulse flex items-center justify-center text-[11px] font-mono text-neutral-400">
              Cargando imagen...
            </div>
          )}
        </div>
      )}

      {msg.videoUrl && (
        <div className="mb-2 rounded-lg overflow-hidden border border-emerald-500/30 bg-black">
          {videoSrc ? (
            <video
              src={videoSrc}
              controls
              playsInline
              className="w-full max-h-60 object-contain"
            />
          ) : (
            <div className="w-56 h-32 bg-neutral-950 animate-pulse flex items-center justify-center text-[11px] font-mono text-neutral-400">
              Cargando video...
            </div>
          )}
        </div>
      )}

      {msg.fileAttachment && (
        <a
          href={fileSrc || '#'}
          download={msg.fileAttachment.name}
          className="mb-2 flex items-center gap-2.5 p-2.5 rounded-xl bg-black/50 border border-emerald-500/35 hover:border-[#00ff66] transition-colors"
        >
          <FileText className="w-5 h-5 text-[#00ff66] shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate">
              {msg.fileAttachment.name}
            </div>
            <div className="text-[10px] font-mono text-emerald-300">
              {formatBytesLabel(msg.fileAttachment.size)} · Descargar
            </div>
          </div>
          <Download className="w-4 h-4 text-emerald-300 shrink-0" />
        </a>
      )}

      {msg.text && <div className="whitespace-pre-wrap">{msg.text}</div>}

      {msg.codeSnippet && (
        <div className="mt-2 p-2 rounded bg-black/60 font-mono text-[11px] text-emerald-300 border border-emerald-500/30 overflow-x-auto">
          <pre>
            <code>{msg.codeSnippet}</code>
          </pre>
        </div>
      )}

      {msg.isAudio && (
        <div className="mt-1 py-1.5 px-2.5 rounded-xl bg-black/45 border border-emerald-500/25 space-y-1.5 min-w-[210px]">
          {audioSrc ? (
            <audio
              src={audioSrc}
              controls
              preload="metadata"
              className="w-full h-8"
            />
          ) : (
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] font-mono text-neutral-300">
                Audio ({msg.audioDuration || '0:00'})
              </span>
            </div>
          )}
          <div className="text-[10px] font-mono text-emerald-300/80">
            Audio · {msg.audioDuration || '0:00'}
          </div>
        </div>
      )}
    </>
  );
};

const AndroidWhiteIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
  </svg>
);

interface WhatsAppClientProps {
  aiHandle?: string;
  userPhone?: string;
  existingPhones?: string[];
  soul?: SoulDirective[];
  memory?: MemoryEntry[];
  identity?: IdentityConfig;
  onOpenSetaStudio?: (prompt?: string) => void;
  sharedMessageFromSeta?: string | null;
  sharedMediaFromSeta?: string | null;
  externalFilter?: 'all' | 'groups';
  onOpenLDtelChannel?: (channelId?: string, searchQuery?: string) => void;
  initialContactId?: string | null;
  onConsumeInitialContactId?: () => void;
}

const LEGACY_DEMO_CONTACT_IDS = new Set([
  'seta-ai',
  'sofia-valenzuela',
  'chromium-core',
  'carlos-mendez',
  'lucia-tanaka',
]);

const LEGACY_DEMO_MESSAGE_IDS = new Set([
  'm1',
  'm2',
  'm3',
  'sv1',
  'sv2',
  'sv3',
  'cc1',
  'cc2',
  'cm1',
  'lt1',
]);

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadRealContacts(): ChatContact[] {
  const savedCustom = loadStored<ChatContact[]>('wwsmobile_custom_contacts', []);
  return savedCustom.filter((c) => !LEGACY_DEMO_CONTACT_IDS.has(c.id));
}

function loadRealMessages(): Record<string, ChatMessage[]> {
  const stored = loadStored<Record<string, ChatMessage[]>>('wwsmobile_chat_messages', {});
  const cleaned: Record<string, ChatMessage[]> = {};
  for (const [contactId, thread] of Object.entries(stored)) {
    if (!Array.isArray(thread)) continue;
    const realMsgs = thread.filter((m) => !LEGACY_DEMO_MESSAGE_IDS.has(m.id));
    if (realMsgs.length > 0 && !LEGACY_DEMO_CONTACT_IDS.has(contactId)) {
      cleaned[contactId] = realMsgs;
    }
  }
  return cleaned;
}

export const WhatsAppClient: React.FC<WhatsAppClientProps> = ({
  aiHandle,
  userPhone,
  existingPhones = [],
  soul,
  memory,
  identity,
  onOpenSetaStudio,
  sharedMessageFromSeta,
  sharedMediaFromSeta,
  externalFilter = 'all',
  onOpenLDtelChannel,
  initialContactId = null,
  onConsumeInitialContactId,
}) => {
  // Only real user-added or imported contacts from localStorage (zero demo/seed contacts)
  const [contacts, setContacts] = useState<ChatContact[]>(loadRealContacts);
  // Device / Google Contacts synced directly in memory without manual addition
  const [syncedGoogleContacts, setSyncedGoogleContacts] = useState<SyncedGoogleContact[]>(() =>
    getCachedSyncedContacts()
  );
  const [activeContactId, setActiveContactId] = useState<string>(() => loadRealContacts()[0]?.id || '');
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

  // Only real user messages persisted in localStorage
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(loadRealMessages);

  const [inputText, setInputText] = useState('');
  const [searchQuery] = useState('');

  useEffect(() => {
    if (!initialContactId) return;
    setActiveContactId(initialContactId);
    setWexListTab('chats');
    setIsChatOpen(true);
    onConsumeInitialContactId?.();
  }, [initialContactId, onConsumeInitialContactId]);

  // Modals & Call / Memory state (Wesxapp aparte de LDtel)
  const [isDirectChatOpen, setIsDirectChatOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isAiGreetingOpen, setIsAiGreetingOpen] = useState(false);
  const [wexListTab, setWexListTab] = useState<'chats' | 'calls' | 'memory'>('chats');
  const [memorySettings, setMemorySettings] = useState<WexMemorySettings>(loadWexMemorySettings);
  const [callHistory, setCallHistory] = useState<WexCallRecord[]>(loadWexCallHistory);
  const [callState, setCallState] = useState<{
    open: boolean;
    isVideo: boolean;
    targetContact?: ChatContact | null;
  }>({
    open: false,
    isVideo: false,
    targetContact: null,
  });
  const [profileCircleContactId, setProfileCircleContactId] = useState<string | null>(null);
  const [longPressContactId, setLongPressContactId] = useState<string | null>(null);
  const [hiddenSyncedContactIds, setHiddenSyncedContactIds] = useState<string[]>(() =>
    loadStored<string[]>('wesxapp_hidden_synced_contacts', [])
  );
  const [invitePromptState, setInvitePromptState] = useState<{
    contact: ChatContact;
    isVideo: boolean;
    inviteMessage: string;
  } | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);

  // Active Chat Tools & Top-Right 3-Dots Menu State
  const [emoticonTrayOpen, setEmoticonTrayOpen] = useState(false);
  const [threeDotsOpen, setThreeDotsOpen] = useState(false);
  const [threeDotsModal, setThreeDotsModal] = useState<
    'new-group' | 'view-contact' | 'media' | 'disappearing' | 'background' | null
  >(null);
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatSearchQuery, setInChatSearchQuery] = useState('');
  const [mutedContactIds, setMutedContactIds] = useState<string[]>(() =>
    loadStored('wex_muted_contacts_v1', [])
  );
  const [disappearingByContact, setDisappearingByContact] = useState<
    Record<string, DisappearingOption>
  >(() => loadStored('wex_disappearing_v1', {}));
  const [chatBgStyle, setChatBgStyle] = useState<ChatBgStyleId>(() =>
    loadStored<ChatBgStyleId>('wex_chat_bg_style_v1', 'transparent')
  );
  const [mediaVisibilityByContact, setMediaVisibilityByContact] = useState<
    Record<string, MediaVisibilityOption>
  >(() => loadStored('wex_media_visibility_v1', {}));
  const [restrictedContactIds, setRestrictedContactIds] = useState<string[]>(() =>
    loadStored('wex_restricted_chats_v1', [])
  );
  const [favoriteContactIds, setFavoriteContactIds] = useState<string[]>(() =>
    loadStored('wex_favorite_contacts_v1', [])
  );
  const [blockedContactIds, setBlockedContactIds] = useState<string[]>(() =>
    loadStored('wex_blocked_contacts_v1', [])
  );
  const [contactLists, setContactLists] = useState<WexContactListEntry[]>(() =>
    loadStored('wex_contact_lists_v1', [])
  );
  const [contactReports, setContactReports] = useState<WexContactReport[]>(() =>
    loadStored('wex_contact_reports_v1', [])
  );

  // Real Audio Recording State (only activates on explicit speaker/mic tap)
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [chatMediaNotice, setChatMediaNotice] = useState<string | null>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingStartRef = useRef<number>(0);
  const recordingTimerRef = useRef<number | null>(null);
  const cancelAudioOnStopRef = useRef(false);

  const chatFileInputRef = useRef<HTMLInputElement>(null);
  const threeDotsContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Pre-warm RAM cache on mount for instant speed
  useEffect(() => {
    optimizeWexRamCache();
  }, []);

  // Sync if contacts were imported from WexSettingsPage or updated via Google Contacts
  useEffect(() => {
    const syncContacts = () => {
      const fresh = loadRealContacts();
      setContacts(fresh);
      warmWexRamCache('wwsmobile_custom_contacts', fresh);
    };
    window.addEventListener('wwsmobile_contacts_updated', syncContacts);
    const unsubGoogle = subscribeSyncedContacts((list) => {
      setSyncedGoogleContacts(list);
    });
    return () => {
      window.removeEventListener('wwsmobile_contacts_updated', syncContacts);
      unsubGoogle();
    };
  }, []);

  // Save messages to localStorage & RAM cache
  useEffect(() => {
    warmWexRamCache('wwsmobile_chat_messages', messages);
    try {
      localStorage.setItem('wwsmobile_chat_messages', JSON.stringify(messages));
    } catch {}
  }, [messages]);

  // Save custom contacts to localStorage & RAM cache
  useEffect(() => {
    warmWexRamCache('wwsmobile_custom_contacts', contacts);
    try {
      localStorage.setItem('wwsmobile_custom_contacts', JSON.stringify(contacts));
    } catch {}
  }, [contacts]);

  const handleUpdateMemorySettings = (next: WexMemorySettings) => {
    setMemorySettings(next);
    saveWexMemorySettings(next);
  };

  const handleCallEnded = (info: CallEndedInfo) => {
    const newRecord: WexCallRecord = {
      id: `wex-call-${Date.now()}`,
      contactId: info.contact.id,
      contactName: info.contact.name,
      phone: info.contact.phone || '',
      isVideo: info.isVideo,
      direction: 'outgoing',
      durationSeconds: info.durationSeconds,
      startedAt: info.startedAt,
      endedAt: info.endedAt,
    };
    setCallHistory((prev) => saveWexCallHistory([newRecord, ...prev]));
  };

  const handleDeleteCallRecord = (id: string) => {
    setCallHistory((prev) => saveWexCallHistory(prev.filter((r) => r.id !== id)));
  };

  const handleClearCallHistory = () => {
    setCallHistory(saveWexCallHistory([]));
  };

  // Persist muted contacts, disappearing timers & chat background style
  useEffect(() => {
    try {
      localStorage.setItem('wex_muted_contacts_v1', JSON.stringify(mutedContactIds));
    } catch {}
  }, [mutedContactIds]);

  useEffect(() => {
    try {
      localStorage.setItem('wex_disappearing_v1', JSON.stringify(disappearingByContact));
    } catch {}
  }, [disappearingByContact]);

  useEffect(() => {
    try {
      localStorage.setItem('wex_chat_bg_style_v1', JSON.stringify(chatBgStyle));
    } catch {}
  }, [chatBgStyle]);

  useEffect(() => {
    try {
      localStorage.setItem('wex_media_visibility_v1', JSON.stringify(mediaVisibilityByContact));
    } catch {}
  }, [mediaVisibilityByContact]);

  useEffect(() => {
    try {
      localStorage.setItem('wex_restricted_chats_v1', JSON.stringify(restrictedContactIds));
    } catch {}
  }, [restrictedContactIds]);

  useEffect(() => {
    try {
      localStorage.setItem('wex_favorite_contacts_v1', JSON.stringify(favoriteContactIds));
    } catch {}
  }, [favoriteContactIds]);

  useEffect(() => {
    try {
      localStorage.setItem('wex_blocked_contacts_v1', JSON.stringify(blockedContactIds));
    } catch {}
  }, [blockedContactIds]);

  useEffect(() => {
    try {
      localStorage.setItem('wex_contact_lists_v1', JSON.stringify(contactLists));
    } catch {}
  }, [contactLists]);

  useEffect(() => {
    try {
      localStorage.setItem('wex_contact_reports_v1', JSON.stringify(contactReports));
    } catch {}
  }, [contactReports]);

  // Close 3-dots menu on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        threeDotsOpen &&
        threeDotsContainerRef.current &&
        !threeDotsContainerRef.current.contains(e.target as Node)
      ) {
        setThreeDotsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [threeDotsOpen]);

  // Cleanup active audio recording tracks on unmount or leaving chat
  const stopAudioTracks = () => {
    if (recordingTimerRef.current) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {}
      });
      audioStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cancelAudioOnStopRef.current = true;
      if (audioRecorderRef.current && audioRecorderRef.current.state !== 'inactive') {
        try {
          audioRecorderRef.current.stop();
        } catch {}
      }
      stopAudioTracks();
    };
  }, []);

  useEffect(() => {
    if (!isChatOpen) {
      setEmoticonTrayOpen(false);
      setThreeDotsOpen(false);
      setInChatSearchOpen(false);
      setInChatSearchQuery('');
    }
  }, [isChatOpen]);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeContactId, messages]);

  const mergedContacts = useMemo<ChatContact[]>(() => {
    const hiddenSet = new Set(hiddenSyncedContactIds);
    const existingIds = new Set(contacts.map((c) => c.id));
    const existingPhones = new Set(
      contacts.map((c) => (c.phone || '').replace(/[^0-9]/g, '')).filter(Boolean)
    );
    const syncedMapped: ChatContact[] = [];
    for (const gc of syncedGoogleContacts) {
      const gId = `gsync-${gc.resourceName.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
      const digits = (gc.phone || '').replace(/[^0-9]/g, '');
      if (hiddenSet.has(gId)) continue;
      if (existingIds.has(gId)) continue;
      if (digits && existingPhones.has(digits)) continue;
      syncedMapped.push({
        id: gId,
        name: gc.name,
        avatar: gc.photoUrl || '',
        whatsappAvatar: gc.photoUrl || undefined,
        hasWesxappAccount: false,
        keepWhatsappPhoto: false,
        status: 'offline',
        about: gc.phone
          ? `Dispositivo · ${gc.phone}`
          : gc.email || 'Sincronizado del dispositivo',
        unreadCount: 0,
        phone: gc.phone || undefined,
      });
    }
    return [...contacts, ...syncedMapped];
  }, [contacts, syncedGoogleContacts, hiddenSyncedContactIds]);

  const handleDeleteContact = (target: ChatContact) => {
    const targetId = target.id;
    setContacts((prev) => prev.filter((c) => c.id !== targetId));
    setMessages((prev) => {
      if (!(targetId in prev)) return prev;
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
    setFavoriteContactIds((prev) => prev.filter((id) => id !== targetId));
    setRestrictedContactIds((prev) => prev.filter((id) => id !== targetId));
    setBlockedContactIds((prev) => prev.filter((id) => id !== targetId));
    setMutedContactIds((prev) => prev.filter((id) => id !== targetId));
    if (targetId.startsWith('gsync-')) {
      setHiddenSyncedContactIds((prev) => {
        const next = prev.includes(targetId) ? prev : [...prev, targetId];
        try {
          localStorage.setItem('wesxapp_hidden_synced_contacts', JSON.stringify(next));
        } catch {}
        return next;
      });
    }
    if (profileCircleContactId === targetId) {
      setProfileCircleContactId(null);
    }
    if (activeContactId === targetId) {
      setActiveContactId('');
      setIsChatOpen(false);
    }
  };

  const handleSendContactCardToWesxapp = (target: ChatContact, text: string) => {
    promoteContactIfSynced(target);
    const ttlSeconds = disappearingByContact[target.id] || 0;
    const sharedMsg: ChatMessage = {
      id: `card-${Date.now()}`,
      senderId: 'me',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered',
      expiresAt: ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : undefined,
    };
    setMessages((prev) => ({
      ...prev,
      [target.id]: [...(prev[target.id] || []), sharedMsg],
    }));
  };

  const promoteContactIfSynced = (target: ChatContact) => {
    if (!target.id.startsWith('gsync-')) return;
    setContacts((prev) => (prev.some((c) => c.id === target.id) ? prev : [target, ...prev]));
  };

  const activeContact =
    mergedContacts.find((c) => c.id === activeContactId) || mergedContacts[0] || null;
  const nowEpoch = Date.now();
  const rawActiveMessages = activeContact ? messages[activeContact.id] || [] : [];
  const activeMessages = rawActiveMessages.filter(
    (m) => !m.expiresAt || m.expiresAt > nowEpoch
  );
  const visibleMessages = inChatSearchQuery.trim()
    ? activeMessages.filter((m) =>
        m.text.toLowerCase().includes(inChatSearchQuery.trim().toLowerCase())
      )
    : activeMessages;
  const activeDisappearingSeconds: DisappearingOption = activeContact
    ? disappearingByContact[activeContact.id] || 0
    : 0;
  const isActiveContactMuted = activeContact ? mutedContactIds.includes(activeContact.id) : false;
  const activeBgStyle =
    CHAT_BG_STYLES.find((s) => s.id === chatBgStyle) || CHAT_BG_STYLES[0];

  const appendOutgoingMessage = (partial: Partial<ChatMessage>) => {
    if (!activeContact) return;
    promoteContactIfSynced(activeContact);
    const targetId = activeContact.id;
    const ttlSeconds = disappearingByContact[targetId] || 0;
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      senderId: 'me',
      text: partial.text || '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered',
      expiresAt: ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : undefined,
      ...partial,
    };
    setMessages((prev) => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), newMsg],
    }));
  };

  const handleChatFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setChatMediaNotice(null);
    if (!file || !activeContact) return;

    try {
      const mime = (file.type || '').toLowerCase();
      const lowerName = (file.name || '').toLowerCase();
      const isGif = mime === 'image/gif' || lowerName.endsWith('.gif');
      const isImage =
        !isGif &&
        (mime.startsWith('image/') ||
          /\.(png|jpe?g|webp|bmp|svg|avif|heic|heif)$/i.test(lowerName));
      const isVideo =
        mime.startsWith('video/') || /\.(mp4|webm|mov|m4v|mkv|avi|3gp)$/i.test(lowerName);
      const isAudio =
        mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i.test(lowerName);

      const prefix = isGif
        ? 'gif'
        : isImage
          ? 'img'
          : isVideo
            ? 'vid'
            : isAudio
              ? 'aud'
              : 'file';

      const mediaRef = await saveWexMediaBlob(file, prefix);

      if (isGif) {
        appendOutgoingMessage({ text: '', gifUrl: mediaRef });
      } else if (isImage) {
        appendOutgoingMessage({ text: file.name, imageUrl: mediaRef });
      } else if (isVideo) {
        appendOutgoingMessage({ text: file.name, videoUrl: mediaRef });
      } else if (isAudio) {
        appendOutgoingMessage({
          text: file.name,
          isAudio: true,
          audioDuration: formatBytesLabel(file.size),
          audioUrl: mediaRef,
        });
      } else {
        appendOutgoingMessage({
          text: `Archivo adjunto: ${file.name}`,
          fileAttachment: {
            name: file.name,
            size: file.size,
            mimeType: file.type || 'application/octet-stream',
            dataUrl: mediaRef,
          },
        });
      }
    } catch {
      setChatMediaNotice('No se pudo procesar el archivo seleccionado en este dispositivo.');
    }
  };

  const handleToggleAudioRecording = async () => {
    setChatMediaNotice(null);
    if (isRecordingAudio) {
      cancelAudioOnStopRef.current = false;
      if (audioRecorderRef.current && audioRecorderRef.current.state !== 'inactive') {
        audioRecorderRef.current.stop();
      }
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setChatMediaNotice('Este navegador no permite grabar audio desde el micrófono.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      audioChunksRef.current = [];
      cancelAudioOnStopRef.current = false;
      recordingStartRef.current = Date.now();
      setRecordingSeconds(0);

      const recorder = new MediaRecorder(stream);
      audioRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const elapsedSecs = Math.max(
          1,
          Math.round((Date.now() - recordingStartRef.current) / 1000)
        );
        const mins = Math.floor(elapsedSecs / 60);
        const secs = elapsedSecs % 60;
        const formattedDur = `${mins}:${secs.toString().padStart(2, '0')}`;
        const mimeType = recorder.mimeType || 'audio/webm';
        const chunks = [...audioChunksRef.current];
        audioChunksRef.current = [];
        stopAudioTracks();
        setIsRecordingAudio(false);
        setRecordingSeconds(0);

        if (cancelAudioOnStopRef.current || chunks.length === 0) return;

        const blob = new Blob(chunks, { type: mimeType });
        void saveWexMediaBlob(blob, 'voice').then((audioRef) => {
          appendOutgoingMessage({
            text: '',
            isAudio: true,
            audioDuration: formattedDur,
            audioUrl: audioRef,
          });
        });
      };

      recorder.start();
      setIsRecordingAudio(true);
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      stopAudioTracks();
      setIsRecordingAudio(false);
      const name = String(err?.name || '');
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setChatMediaNotice('Permiso de micrófono denegado para grabar audio.');
      } else {
        setChatMediaNotice('No se pudo activar la grabación de audio en este dispositivo.');
      }
    }
  };

  const handleCancelAudioRecording = () => {
    cancelAudioOnStopRef.current = true;
    if (audioRecorderRef.current && audioRecorderRef.current.state !== 'inactive') {
      try {
        audioRecorderRef.current.stop();
      } catch {}
    }
    stopAudioTracks();
    setIsRecordingAudio(false);
    setRecordingSeconds(0);
  };

  const handleCreateGroupFromMenu = (groupName: string, memberIds: string[]) => {
    const id = `grupo-${Date.now()}`;
    const membersNames = mergedContacts
      .filter((c) => memberIds.includes(c.id))
      .map((c) => c.name)
      .join(', ');
    const newGroup: ChatContact = {
      id,
      name: groupName.toLowerCase().includes('grupo') ? groupName : `Grupo: ${groupName}`,
      avatar: '',
      status: 'offline',
      about: membersNames ? `Integrantes: ${membersNames}` : 'Grupo de Wesxapp',
      unreadCount: 0,
    };
    setContacts((prev) => [newGroup, ...prev]);
    setActiveContactId(id);
    setIsChatOpen(true);
  };

  const handleToggleMuteActiveContact = () => {
    if (!activeContact) return;
    setMutedContactIds((prev) =>
      prev.includes(activeContact.id)
        ? prev.filter((id) => id !== activeContact.id)
        : [...prev, activeContact.id]
    );
    setThreeDotsOpen(false);
  };

  // If a message was shared from §ETA ★ and a contact exists, append it
  useEffect(() => {
    if (sharedMessageFromSeta && activeContact) {
      const targetId = activeContact.id;
      const newMsg: ChatMessage = {
        id: `shared-${Date.now()}`,
        senderId: 'me',
        text: sharedMessageFromSeta,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'read',
        imageUrl: sharedMediaFromSeta || undefined,
      };
      setMessages((prev) => ({
        ...prev,
        [targetId]: [...(prev[targetId] || []), newMsg],
      }));
      setIsChatOpen(true);
    }
  }, [sharedMessageFromSeta, sharedMediaFromSeta, activeContact]);

  // Touch/click contact to enter chat
  const handleSelectContact = (contactId: string) => {
    setActiveContactId(contactId);
    setIsChatOpen(true);
    setContacts((prev) =>
      prev.map((c) => (c.id === contactId ? { ...c, unreadCount: 0 } : c))
    );
  };

  // Add phone number contact and open chat immediately
  const handleAddContactAndOpenChat = (
    phone: string,
    name?: string,
    initialMsg?: string,
    options?: { whatsappAvatar?: string; hasWesxappAccount?: boolean }
  ) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const id = `phone-${cleanPhone || Date.now()}`;
    const displayName = name?.trim() || `Contacto (${phone.trim()})`;
    const waPhoto = options?.whatsappAvatar;

    const newContact: ChatContact = {
      id,
      name: displayName,
      avatar: waPhoto || '',
      whatsappAvatar: waPhoto,
      hasWesxappAccount: Boolean(options?.hasWesxappAccount),
      keepWhatsappPhoto: false,
      status: 'offline',
      about: phone.trim(),
      unreadCount: 0,
      phone: phone.trim(),
    };

    setContacts((prev) => [newContact, ...prev.filter((c) => c.id !== id)]);

    if (initialMsg?.trim()) {
      const firstMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        senderId: 'me',
        text: initialMsg.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'delivered',
      };
      setMessages((prev) => ({
        ...prev,
        [id]: [...(prev[id] || []), firstMsg],
      }));
    }

    setActiveContactId(id);
    setIsChatOpen(true);
    setIsDirectChatOpen(false);
  };

  const handleSaveEditedContact = (updated: ChatContact) => {
    setContacts((prev) =>
      prev.some((c) => c.id === updated.id)
        ? prev.map((c) => (c.id === updated.id ? updated : c))
        : [updated, ...prev]
    );
  };

  const handleAttemptCall = (targetContact: ChatContact, isVideo: boolean) => {
    if (blockedContactIds.includes(targetContact.id)) {
      setChatMediaNotice(
        `${targetContact.name} está bloqueado. Desbloquéalo desde su perfil para volver a interactuar.`
      );
      return;
    }

    promoteContactIfSynced(targetContact);

    if (targetContact.hasWesxappAccount) {
      setProfileCircleContactId(null);
      setCallState({ open: true, isVideo, targetContact });
      return;
    }

    const appOrigin = typeof window !== 'undefined' ? window.location.origin : '';
    const inviteText = `Invitación a Wesxapp (${
      isVideo ? 'Videollamada' : 'Llamada'
    }): Hola ${targetContact.name}, quiero hacer ${
      isVideo ? 'una videollamada' : 'una llamada'
    } contigo en nuestra nueva plataforma de mensajería Wesxapp. Por mensaje sí podemos hablar aquí, pero para llamadas accede a ${appOrigin} y presiona el botón con el texto «wex».`;

    const ttlSeconds = disappearingByContact[targetContact.id] || 0;
    const inviteMsg: ChatMessage = {
      id: `invite-${Date.now()}`,
      senderId: 'me',
      text: inviteText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered',
      expiresAt: ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : undefined,
    };

    setMessages((prev) => ({
      ...prev,
      [targetContact.id]: [...(prev[targetContact.id] || []), inviteMsg],
    }));
    setProfileCircleContactId(null);
    setInviteCopied(false);
    setInvitePromptState({
      contact: targetContact,
      isVideo,
      inviteMessage: inviteText,
    });
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !activeContact) return;
    if (blockedContactIds.includes(activeContact.id)) {
      setChatMediaNotice('Chat bloqueado. Desbloquea este contacto para enviar mensajes.');
      return;
    }

    promoteContactIfSynced(activeContact);
    const userText = inputText;
    const targetId = activeContact.id;
    const ttlSeconds = disappearingByContact[targetId] || 0;
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      senderId: 'me',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered',
      expiresAt: ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : undefined,
    };

    setMessages((prev) => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), newMsg],
    }));
    setInputText('');

    if (activeContact.isAi) {
      try {
        const res = await fetch('/api/seta/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userText,
            tool: userText.toLowerCase().startsWith('/search') ? 'search' : 'general',
            useWebSearch: true,
            aiHandle,
            soul,
            memory,
            identity,
          }),
        });
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          senderId: targetId,
          text:
            res.ok && data.reply
              ? data.reply
              : `Aviso: ${data.error || 'No se pudo contactar al servidor inteligente.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'read',
        };
        setMessages((prev) => ({
          ...prev,
          [targetId]: [...(prev[targetId] || []), aiMsg],
        }));
      } catch {
        const errMsg: ChatMessage = {
          id: `ai-err-${Date.now()}`,
          senderId: targetId,
          text: 'No se pudo conectar con el servidor inteligente en este momento.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'read',
        };
        setMessages((prev) => ({
          ...prev,
          [targetId]: [...(prev[targetId] || []), errMsg],
        }));
      }
    }
  };

  const filteredContacts = mergedContacts.filter((c) => {
    if (externalFilter === 'groups' && !c.name.toLowerCase().includes('grupo')) return false;
    if (
      searchQuery &&
      !c.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !(c.phone || '').toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const activeContactCleanPhone = activeContact?.phone
    ? activeContact.phone.replace(/[^0-9]/g, '')
    : '';
  const lastMyMessage = [...activeMessages].reverse().find((m) => m.senderId === 'me')?.text || '';
  const activeContactWaMeUrl = activeContactCleanPhone
    ? `https://wa.me/${activeContactCleanPhone}${
        lastMyMessage ? `?text=${encodeURIComponent(lastMyMessage)}` : ''
      }`
    : '';

  return (
    <div className="w-full flex-1 flex flex-col font-sans min-h-0">
      {!isChatOpen || !activeContact ? (
        /* Solo contactos reales, historial de llamadas Wesxapp y control RAM/cookies sobre el fondo Matrix */
        <div className="w-full max-w-3xl mx-auto flex-1 flex flex-col justify-between min-h-0">
          {/* Sub-navigation bar inside Wesxapp (wex): Chats | Llamadas Wesxapp | Memoria · Cookies · RAM */}
          <div className="px-2 sm:px-4 pt-2 pb-1">
            <div
              role="tablist"
              aria-label="Secciones de Wesxapp"
              className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/70 border border-emerald-500/30 backdrop-blur-xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={wexListTab === 'chats'}
                onClick={() => setWexListTab('chats')}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-xl font-mono text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  wexListTab === 'chats'
                    ? 'bg-[#00ff66] text-black font-bold shadow-[0_0_12px_rgba(0,255,102,0.35)]'
                    : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span>Chats ({mergedContacts.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={wexListTab === 'calls'}
                onClick={() => setWexListTab('calls')}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-xl font-mono text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  wexListTab === 'calls'
                    ? 'bg-[#00ff66] text-black font-bold shadow-[0_0_12px_rgba(0,255,102,0.35)]'
                    : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80'
                }`}
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>Llamadas ({callHistory.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={wexListTab === 'memory'}
                onClick={() => setWexListTab('memory')}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-xl font-mono text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  wexListTab === 'memory'
                    ? 'bg-[#00ff66] text-black font-bold shadow-[0_0_12px_rgba(0,255,102,0.35)]'
                    : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80'
                }`}
              >
                <Cpu className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Memoria · RAM</span>
              </button>
            </div>
          </div>

          {wexListTab === 'chats' ? (
            /* Contact List directly on background */
            <div className="flex-1 overflow-y-auto px-2 sm:px-4 pt-2 pb-4 space-y-2">
              {/* Sincronización directa de contactos del dispositivo + agregar contacto manual */}
              <div className="rounded-2xl bg-black/55 border border-emerald-500/25 backdrop-blur-md p-2.5 flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <GoogleContactsSyncControl
                    compact
                    syncedCount={syncedGoogleContacts.length}
                    onContactsSynced={(list) => setSyncedGoogleContacts(list)}
                    onSignedOut={() => setSyncedGoogleContacts([])}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setIsDirectChatOpen(true)}
                  className="p-2.5 rounded-xl bg-emerald-500/20 hover:bg-[#00ff66] text-emerald-300 hover:text-black border border-[#00ff66]/60 hover:border-[#00ff66] transition-all cursor-pointer shrink-0 shadow-[0_0_12px_rgba(0,255,102,0.22)] flex items-center justify-center"
                  title="Agregar número telefónico y nombre de WhatsApp para chatear directo en app"
                  aria-label="Agregar contacto"
                >
                  <UserPlus className="w-4 h-4" />
                </button>
              </div>

              {filteredContacts.map((contact) => {
                const contactMsgs = messages[contact.id] || [];
                const lastMsg = contactMsgs[contactMsgs.length - 1];
                const isFav = favoriteContactIds.includes(contact.id);
                const isRestr = restrictedContactIds.includes(contact.id);
                const isBlk = blockedContactIds.includes(contact.id);

                return (
                  <div
                    key={contact.id}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setLongPressContactId(contact.id);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-colors hover:bg-emerald-500/10"
                  >
                    {/* Círculo de contacto: al tocarlo abre foto unificada WhatsApp/Wesxapp, 3 puntos y botones Llamar/Video/Buscar */}
                    <button
                      type="button"
                      onClick={() => setProfileCircleContactId(contact.id)}
                      className="relative w-12 h-12 shrink-0 rounded-full cursor-pointer hover:ring-2 hover:ring-[#00ff66] transition-all"
                      title={`Ver círculo de perfil de ${contact.name}`}
                      aria-label={`Ver círculo de perfil de ${contact.name}`}
                    >
                      <WexContactAvatar
                        contact={contact}
                        className="w-12 h-12 shadow-[0_0_10px_rgba(0,0,0,0.6)]"
                      />
                    </button>

                    {/* Info: al tocar abre chat integrado al fondo */}
                    <button
                      type="button"
                      onClick={() => handleSelectContact(contact.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] truncate flex items-center gap-1.5">
                          <span className="truncate">{contact.name}</span>
                          {isFav && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />}
                          {isRestr && <ShieldAlert className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                          {isBlk && <Ban className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                        </span>
                        <span className="text-[10px] text-emerald-300/80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] shrink-0 font-mono">
                          {lastMsg ? lastMsg.timestamp : contact.lastSeen || ''}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="text-xs text-neutral-200/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] truncate">
                          {isRestr
                            ? 'Chat restringido · Toca para abrir'
                            : isBlk
                              ? 'Chat bloqueado'
                              : lastMsg
                                ? lastMsg.text || 'Archivo multimedia'
                                : contact.about || contact.phone || 'Contacto guardado'}
                        </p>
                        {contact.unreadCount && contact.unreadCount > 0 ? (
                          <span className="ml-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00ff66] text-black text-[10px] font-bold flex items-center justify-center shrink-0">
                            {contact.unreadCount}
                          </span>
                        ) : null}
                      </div>
                    </button>

                    {/* Botón de mantener presionado: Eliminar o Enviar a... */}
                    <LongPressHoldButton
                      compact
                      label={contact.name}
                      onLongPress={() => setLongPressContactId(contact.id)}
                    />
                  </div>
                );
              })}

              {filteredContacts.length === 0 && (
                <div className="my-8 mx-auto max-w-md rounded-3xl border border-emerald-500/35 bg-black/65 backdrop-blur-xl p-7 text-center space-y-3 shadow-[0_0_24px_rgba(0,255,102,0.12)]">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-[#00ff66]/55 flex items-center justify-center text-[#00ff66] mx-auto">
                    <MessageSquarePlus className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-extrabold font-mono text-white">
                    {mergedContacts.length === 0
                      ? 'Sincroniza o agrega contactos en wex'
                      : externalFilter === 'groups'
                      ? 'Aún no tienes grupos en wex'
                      : 'Sin coincidencias en tus contactos'}
                  </h3>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {mergedContacts.length === 0
                      ? 'Pulsa "Sign in with Google · Sincronizar dispositivo" arriba para ver todos tus contactos aquí al instante sin tener que agregarlos uno por uno.'
                      : 'Prueba otra búsqueda o sincroniza tus contactos del dispositivo.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsDirectChatOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs inline-flex items-center gap-2 cursor-pointer shadow-[0_0_14px_rgba(0,255,102,0.35)]"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Agregar número manual</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <WexCallHistoryPanel
              activeSubTab={wexListTab}
              contacts={mergedContacts}
              callHistory={callHistory}
              memorySettings={memorySettings}
              onUpdateMemorySettings={handleUpdateMemorySettings}
              onStartCall={(targetContact, isVideo) =>
                handleAttemptCall(targetContact, isVideo)
              }
              onOpenChatWithContact={(contactId) => {
                setWexListTab('chats');
                handleSelectContact(contactId);
              }}
              onDeleteCallRecord={handleDeleteCallRecord}
              onClearCallHistory={handleClearCallHistory}
            />
          )}
        </div>
      ) : (
        /* Active Chat View — integrated directly onto the platform background */
        <div
          className={`w-full max-w-3xl mx-auto flex-1 flex flex-col justify-between min-h-0 rounded-2xl transition-colors ${activeBgStyle.overlayClass}`}
        >
          {/* Active Chat Header */}
          <div className="relative z-30 px-2 sm:px-4 py-2.5 border-b border-emerald-500/20 bg-black/30 backdrop-blur-sm flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="p-1.5 -ml-1 text-emerald-400 hover:text-white rounded-lg hover:bg-emerald-500/15 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                title="Volver a contactos"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="text-xs font-mono hidden sm:inline">Contactos</span>
              </button>

              <button
                type="button"
                onClick={() => setProfileCircleContactId(activeContact.id)}
                className="relative w-10 h-10 shrink-0 rounded-full cursor-pointer hover:ring-2 hover:ring-[#00ff66] transition-all"
                title={`Abrir círculo de perfil de ${activeContact.name}`}
                aria-label={`Abrir círculo de perfil de ${activeContact.name}`}
              >
                <WexContactAvatar
                  contact={activeContact}
                  className="w-10 h-10"
                  textClassName="text-xs"
                />
              </button>

              <button
                type="button"
                onClick={() => setProfileCircleContactId(activeContact.id)}
                className="min-w-0 text-left cursor-pointer"
                title="Ver círculo de perfil y dirección de contacto"
              >
                <h3 className="text-xs font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] flex items-center gap-1.5 truncate">
                  <span className="truncate">{activeContact.name}</span>
                  {activeContact.isAi && (
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                  {isActiveContactMuted && (
                    <BellOff
                      className="w-3.5 h-3.5 text-amber-300 shrink-0"
                      aria-label="Notificaciones silenciadas"
                    />
                  )}
                  {activeDisappearingSeconds > 0 && (
                    <Clock
                      className="w-3.5 h-3.5 text-sky-300 shrink-0"
                      aria-label="Mensajes temporales activos"
                    />
                  )}
                </h3>
                <span className="text-[11px] font-mono text-emerald-300 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] truncate block">
                  {activeContact.phone || activeContact.about || 'Guardado localmente'}
                </span>
              </button>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-1 text-neutral-300 shrink-0">
              {activeContactWaMeUrl && (
                <a
                  href={activeContactWaMeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/45 text-emerald-300 text-[11px] font-mono flex items-center gap-1"
                  title="Abrir conversación en WhatsApp"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">wa.me</span>
                </a>
              )}

              {activeContact.isAi && onOpenSetaStudio && (
                <button
                  type="button"
                  onClick={() => onOpenSetaStudio()}
                  className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900 text-xs font-mono mr-1 transition-colors cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Studio</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleAttemptCall(activeContact, false)}
                className="p-2 rounded-full hover:bg-emerald-500/15 hover:text-white transition-colors cursor-pointer"
                title="Llamada de voz"
              >
                <Phone className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleAttemptCall(activeContact, true)}
                className="p-2 rounded-full hover:bg-emerald-500/15 hover:text-white transition-colors cursor-pointer"
                title="Videollamada"
              >
                <Video className="w-4 h-4" />
              </button>

              {/* Botón de mantener presionado: Eliminar o Enviar a... */}
              <LongPressHoldButton
                compact
                label={activeContact.name}
                onLongPress={() => setLongPressContactId(activeContact.id)}
              />

              {/* Botón de 3 puntos verticales (arriba lado derecho) */}
              <div className="relative" ref={threeDotsContainerRef}>
                <button
                  type="button"
                  onClick={() => setThreeDotsOpen((prev) => !prev)}
                  className="p-2 rounded-full hover:bg-emerald-500/20 text-emerald-300 hover:text-white transition-colors cursor-pointer"
                  aria-label="Más opciones del chat"
                  aria-expanded={threeDotsOpen}
                  title="Opciones del chat"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {threeDotsOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-emerald-500/40 bg-neutral-950/95 backdrop-blur-xl shadow-2xl p-1.5 space-y-0.5 z-50 text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => {
                        setThreeDotsOpen(false);
                        setThreeDotsModal('new-group');
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-neutral-100 flex items-center gap-2.5 cursor-pointer text-left"
                    >
                      <Users className="w-4 h-4 text-[#00ff66] shrink-0" />
                      <span>Nuevo grupo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setThreeDotsOpen(false);
                        setProfileCircleContactId(activeContact.id);
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-neutral-100 flex items-center gap-2.5 cursor-pointer text-left"
                    >
                      <UserCheck className="w-4 h-4 text-[#00ff66] shrink-0" />
                      <span>Ver contacto</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setThreeDotsOpen(false);
                        setInChatSearchOpen((prev) => !prev);
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-neutral-100 flex items-center gap-2.5 cursor-pointer text-left"
                    >
                      <Search className="w-4 h-4 text-[#00ff66] shrink-0" />
                      <span>Buscar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setThreeDotsOpen(false);
                        setThreeDotsModal('media');
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-neutral-100 flex items-center gap-2.5 cursor-pointer text-left"
                    >
                      <FolderOpen className="w-4 h-4 text-[#00ff66] shrink-0" />
                      <span>Archivos, fotos y videos</span>
                    </button>

                    <div className="my-1 border-t border-neutral-800" />

                    <button
                      type="button"
                      onClick={handleToggleMuteActiveContact}
                      className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-neutral-100 flex items-center justify-between gap-2 cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        {isActiveContactMuted ? (
                          <Bell className="w-4 h-4 text-amber-300 shrink-0" />
                        ) : (
                          <BellOff className="w-4 h-4 text-amber-300 shrink-0" />
                        )}
                        <span>
                          {isActiveContactMuted
                            ? 'Activar notificaciones'
                            : 'Silenciar notificaciones'}
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setThreeDotsOpen(false);
                        setThreeDotsModal('disappearing');
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-neutral-100 flex items-center justify-between gap-2 cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-sky-300 shrink-0" />
                        <span>Mensajes temporales</span>
                      </span>
                      {activeDisappearingSeconds > 0 && (
                        <span className="text-[10px] text-sky-300">Activo</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setThreeDotsOpen(false);
                        setThreeDotsModal('background');
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-neutral-100 flex items-center gap-2.5 cursor-pointer text-left"
                    >
                      <Palette className="w-4 h-4 text-pink-300 shrink-0" />
                      <span>Estilo de fondos</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Optional In-Chat Search Strip */}
          {inChatSearchOpen && (
            <div className="px-2 sm:px-4 py-2 border-b border-emerald-500/20 bg-black/50 backdrop-blur-md flex items-center gap-2">
              <Search className="w-4 h-4 text-[#00ff66] shrink-0" />
              <input
                type="text"
                value={inChatSearchQuery}
                onChange={(e) => setInChatSearchQuery(e.target.value)}
                placeholder="Buscar mensajes en esta conversación..."
                className="flex-1 bg-transparent text-xs text-white placeholder-neutral-400 focus:outline-none"
                autoFocus
              />
              <span className="text-[11px] font-mono text-emerald-300 shrink-0">
                {visibleMessages.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setInChatSearchOpen(false);
                  setInChatSearchQuery('');
                }}
                className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Cerrar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Messages Stream directly over platform background */}
          <div className="flex-1 px-2 sm:px-4 py-4 overflow-y-auto space-y-3">
            <div className="flex justify-center my-1">
              <span className="text-[11px] text-emerald-300/75 font-mono drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                Guardado local real en Wesxapp · Historial persistente
              </span>
            </div>

            {activeContact.isAi && (
              <div className="flex flex-col items-center my-2">
                {!isAiGreetingOpen ? (
                  <button
                    type="button"
                    onClick={() => setIsAiGreetingOpen(true)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-mono transition-all shadow-md cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Sugerencias rápidas</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="w-full max-w-md p-4 rounded-2xl bg-black/70 backdrop-blur-md border border-emerald-500/50 shadow-2xl relative space-y-3">
                    <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                      <span className="text-xs font-bold text-white font-mono">
                        {aiHandle || 'wex'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsAiGreetingOpen(false)}
                        className="flex items-center gap-1 text-[11px] font-mono text-neutral-400 hover:text-white px-2 py-0.5 rounded-md hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        <span>Cerrar</span>
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {visibleMessages.length === 0 ? (
              <div className="py-12 text-center text-xs font-mono text-neutral-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {inChatSearchQuery.trim()
                  ? `No se encontraron mensajes con "${inChatSearchQuery.trim()}".`
                  : `Aún no hay mensajes con ${activeContact.name}. Escribe abajo para guardar el primero en tu historial.`}
              </div>
            ) : (
              visibleMessages.map((msg) => {
                const isMe = msg.senderId === 'me';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-3 text-xs leading-relaxed backdrop-blur-sm shadow-md ${
                        isMe
                          ? 'bg-[#005c4b]/85 text-white rounded-tr-none border border-emerald-400/25'
                          : 'bg-black/65 text-neutral-100 rounded-tl-none border border-emerald-500/25'
                      }`}
                    >
                      <WexMessageBubbleContent msg={msg} />

                      <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-neutral-300/80 font-mono">
                        <span>{msg.timestamp}</span>
                        {isMe && <CheckCheck className="w-3.5 h-3.5 text-sky-400" />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Honest Audio / File Error Banner */}
          {chatMediaNotice && (
            <div className="mx-2 sm:mx-4 mb-2 rounded-xl border border-amber-400/50 bg-black/80 px-3 py-2 text-xs text-amber-200 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{chatMediaNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setChatMediaNotice(null)}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Chat Limitado / Restringido & Bloqueado Banners */}
          {restrictedContactIds.includes(activeContact.id) && (
            <div className="mx-2 sm:mx-4 mb-1.5 rounded-xl border border-amber-400/45 bg-black/75 px-3 py-1.5 text-[11px] text-amber-200 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>Chat restringido (modo limitado activo)</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  setRestrictedContactIds((prev) => prev.filter((id) => id !== activeContact.id))
                }
                className="text-amber-300 underline font-mono cursor-pointer shrink-0"
              >
                Quitar restricción
              </button>
            </div>
          )}

          {blockedContactIds.includes(activeContact.id) && (
            <div className="mx-2 sm:mx-4 mb-1.5 rounded-xl border border-rose-500/50 bg-rose-950/75 px-3 py-2 text-xs text-rose-100 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Ban className="w-4 h-4 text-rose-300 shrink-0" />
                <span>Bloqueaste a {activeContact.name}. Desbloquéalo para enviar mensajes.</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  setBlockedContactIds((prev) => prev.filter((id) => id !== activeContact.id))
                }
                className="px-2.5 py-1 rounded-lg bg-white text-black font-mono font-bold text-[11px] cursor-pointer shrink-0"
              >
                Desbloquear
              </button>
            </div>
          )}

          {/* 4-Button Emoticonos & Personas Tray (Emoji, GIF, GAMETA GIA, Stickers) */}
          <EmoticonAndToolsTray
            isOpen={emoticonTrayOpen}
            contactName={activeContact.name}
            currentDraft={inputText}
            onClose={() => setEmoticonTrayOpen(false)}
            onInsertEmoji={(emoji) => setInputText((prev) => `${prev}${emoji}`)}
            onSendGif={(gifUrl) => {
              if (!blockedContactIds.includes(activeContact.id)) {
                appendOutgoingMessage({ text: '', gifUrl });
              }
            }}
            onSendSticker={(stickerUrl) => {
              if (!blockedContactIds.includes(activeContact.id)) {
                appendOutgoingMessage({ text: '', stickerUrl });
              }
            }}
            onApplyGametaDraft={(text) => setInputText(text)}
          />

          {/* Bottom Chat Bar: [Emoticonos+Personas] [ Input + (Archivo/Foto/Video inside) ] [Bocina audio / Enviar] */}
          <div className="sticky bottom-0 z-20 w-full px-2 sm:px-4 pb-3 pt-2 mt-auto flex items-center gap-2 border-t border-emerald-500/20 bg-black/30 backdrop-blur-sm">
            <input
              ref={chatFileInputRef}
              type="file"
              onChange={(e) => void handleChatFileAttach(e)}
              className="hidden"
            />

            {/* 1. Único botón a la izquierda: Emoticonos y Personas (abre Emoji, GIF, GAMETA GIA y Stickers) */}
            <button
              type="button"
              disabled={blockedContactIds.includes(activeContact.id)}
              onClick={() => setEmoticonTrayOpen((prev) => !prev)}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl border flex items-center gap-1 transition-all cursor-pointer shrink-0 disabled:opacity-40 ${
                emoticonTrayOpen
                  ? 'bg-[#00ff66] text-black border-emerald-200 shadow-[0_0_12px_rgba(0,255,102,0.45)]'
                  : 'bg-emerald-950/65 text-emerald-300 border-[#00ff66]/50 hover:border-[#00ff66] hover:text-white'
              }`}
              title="Emoticonos y personas (Emoji, GIF, GAMETA GIA y Stickers)"
              aria-label="Emoticonos y personas"
            >
              <Smile className="w-4 h-4" />
              <Users className="w-3.5 h-3.5" />
            </button>

            {/* 2. Barra de texto con logo de clip/archivos ADENTRO para extraer fotos, videos y archivos */}
            {isRecordingAudio ? (
              <div className="flex-1 px-3.5 py-2 rounded-xl bg-rose-950/75 border border-rose-400/60 flex items-center justify-between gap-2 text-xs font-mono text-rose-100">
                <span className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-rose-300 animate-pulse" />
                  <span>
                    Grabando audio · {Math.floor(recordingSeconds / 60)}:
                    {(recordingSeconds % 60).toString().padStart(2, '0')}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleCancelAudioRecording}
                  className="px-2 py-1 rounded-lg bg-black/50 hover:bg-black text-rose-200 text-[11px] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <div className="flex-1 flex items-center rounded-xl bg-emerald-950/65 backdrop-blur-md border border-[#00ff66]/55 focus-within:border-[#00ff66] pr-1.5">
                <input
                  type="text"
                  disabled={blockedContactIds.includes(activeContact.id)}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={
                    blockedContactIds.includes(activeContact.id)
                      ? 'Chat bloqueado...'
                      : `Escribe un mensaje para ${activeContact.name}...`
                  }
                  className="flex-1 px-3.5 py-2.5 bg-transparent text-xs text-white placeholder-emerald-200/70 focus:outline-none min-w-0 disabled:opacity-50"
                />
                <button
                  type="button"
                  disabled={blockedContactIds.includes(activeContact.id)}
                  onClick={() => chatFileInputRef.current?.click()}
                  className="p-2 rounded-lg text-emerald-300 hover:text-white hover:bg-emerald-500/20 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
                  title="Extraer archivos, fotos o videos del dispositivo"
                  aria-label="Adjuntar archivos, fotos o videos"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* 3. Botón por fuera de la barra: Enviar texto o Bocina para mandar audios de reproducción */}
            {inputText.trim() && !isRecordingAudio ? (
              <button
                type="button"
                disabled={blockedContactIds.includes(activeContact.id)}
                onClick={handleSendMessage}
                className="min-h-[42px] min-w-[42px] p-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold transition-all shadow-[0_0_12px_rgba(0,255,102,0.35)] cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-40"
                title="Enviar mensaje"
                aria-label="Enviar mensaje"
              >
                <Send className="w-4 h-4 text-black" />
              </button>
            ) : (
              <button
                type="button"
                disabled={blockedContactIds.includes(activeContact.id)}
                onClick={() => void handleToggleAudioRecording()}
                className={`min-h-[42px] min-w-[42px] p-2.5 rounded-full font-bold transition-all cursor-pointer flex items-center justify-center shrink-0 border disabled:opacity-40 ${
                  isRecordingAudio
                    ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.5)]'
                    : 'bg-emerald-950/75 hover:bg-[#00ff66] text-[#00ff66] hover:text-black border-[#00ff66]/55'
                }`}
                title={
                  isRecordingAudio
                    ? 'Detener y enviar audio al chat'
                    : 'Mandar audio de reproducción (pide permiso de micrófono)'
                }
                aria-label={
                  isRecordingAudio ? 'Detener y enviar audio' : 'Mandar audio de reproducción'
                }
              >
                {isRecordingAudio ? (
                  <Square className="w-4 h-4 fill-current" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Modals del menú de 3 puntos verticales */}
          <WexThreeDotsModal
            modalType={threeDotsModal}
            onClose={() => setThreeDotsModal(null)}
            activeContact={activeContact}
            allContacts={mergedContacts.filter((c) => c.id !== activeContact.id)}
            messages={activeMessages}
            waMeUrl={activeContactWaMeUrl}
            currentDisappearing={activeDisappearingSeconds}
            currentBgStyle={chatBgStyle}
            onCreateGroup={handleCreateGroupFromMenu}
            onStartVoiceCall={() => handleAttemptCall(activeContact, false)}
            onStartVideoCall={() => handleAttemptCall(activeContact, true)}
            onChangeDisappearing={(seconds) => {
              setDisappearingByContact((prev) => ({
                ...prev,
                [activeContact.id]: seconds,
              }));
            }}
            onChangeBgStyle={(id) => setChatBgStyle(id)}
          />
        </div>
      )}

      {/* Círculo de perfil del contacto (foto WhatsApp/Wesxapp, 3 puntos y botones completos del chat) */}
      {(() => {
        const circleContact =
          mergedContacts.find((c) => c.id === profileCircleContactId) || null;
        const circleId = circleContact?.id || '';
        const circleMsgs = circleId
          ? (messages[circleId] || []).filter((m) => !m.expiresAt || m.expiresAt > nowEpoch)
          : [];
        return (
          <WexContactCircleModal
            isOpen={Boolean(circleContact)}
            contact={circleContact}
            allContacts={mergedContacts}
            contactMessages={circleMsgs}
            localOwnerId={userPhone || aiHandle || 'wesxapp-local'}
            isMuted={mutedContactIds.includes(circleId)}
            mediaVisibility={mediaVisibilityByContact[circleId] || 'default'}
            disappearingSeconds={disappearingByContact[circleId] || 0}
            isRestricted={restrictedContactIds.includes(circleId)}
            isFavorite={favoriteContactIds.includes(circleId)}
            isBlocked={blockedContactIds.includes(circleId)}
            contactLists={contactLists}
            onClose={() => setProfileCircleContactId(null)}
            onBackToChat={(target) => {
              setProfileCircleContactId(null);
              setActiveContactId(target.id);
              setIsChatOpen(true);
            }}
            onSaveContact={handleSaveEditedContact}
            onCallVoice={(target) => handleAttemptCall(target, false)}
            onCallVideo={(target) => handleAttemptCall(target, true)}
            onOpenSearch={(target) => {
              setProfileCircleContactId(null);
              setActiveContactId(target.id);
              setIsChatOpen(true);
              setInChatSearchOpen(true);
            }}
            onToggleMute={(cid) => {
              setMutedContactIds((prev) =>
                prev.includes(cid) ? prev.filter((id) => id !== cid) : [...prev, cid]
              );
            }}
            onChangeMediaVisibility={(cid, opt) => {
              setMediaVisibilityByContact((prev) => ({ ...prev, [cid]: opt }));
            }}
            onChangeDisappearing={(cid, seconds) => {
              setDisappearingByContact((prev) => ({ ...prev, [cid]: seconds }));
            }}
            onToggleRestricted={(cid) => {
              setRestrictedContactIds((prev) =>
                prev.includes(cid) ? prev.filter((id) => id !== cid) : [...prev, cid]
              );
            }}
            onToggleFavorite={(cid) => {
              setFavoriteContactIds((prev) =>
                prev.includes(cid) ? prev.filter((id) => id !== cid) : [...prev, cid]
              );
            }}
            onToggleContactInList={(listId, cid) => {
              setContactLists((prev) =>
                prev.map((l) =>
                  l.id === listId
                    ? {
                        ...l,
                        contactIds: l.contactIds.includes(cid)
                          ? l.contactIds.filter((id) => id !== cid)
                          : [...l.contactIds, cid],
                      }
                    : l
                )
              );
            }}
            onCreateContactList={(listName, cid) => {
              const newEntry: WexContactListEntry = {
                id: `list-${Date.now()}`,
                name: listName,
                contactIds: [cid],
              };
              setContactLists((prev) => [newEntry, ...prev]);
            }}
            onCreateGroupWithContact={(groupName, memberIds) => {
              setProfileCircleContactId(null);
              handleCreateGroupFromMenu(groupName, memberIds);
            }}
            onClearChat={(cid) => {
              setMessages((prev) => ({ ...prev, [cid]: [] }));
            }}
            onDeleteSingleMessage={(cid, msgId) => {
              setMessages((prev) => ({
                ...prev,
                [cid]: (prev[cid] || []).filter((m) => m.id !== msgId),
              }));
            }}
            onToggleBlock={(cid) => {
              setBlockedContactIds((prev) =>
                prev.includes(cid) ? prev.filter((id) => id !== cid) : [...prev, cid]
              );
            }}
            onSubmitReport={(cid, reason, details, alsoBlock) => {
              const target = mergedContacts.find((c) => c.id === cid);
              const report: WexContactReport = {
                id: `rep-${Date.now()}`,
                contactId: cid,
                contactName: target?.name || 'Contacto',
                reason,
                details,
                createdAt: new Date().toISOString(),
              };
              setContactReports((prev) => [report, ...prev]);
              if (alsoBlock) {
                setBlockedContactIds((prev) => (prev.includes(cid) ? prev : [...prev, cid]));
              }
            }}
          />
        );
      })()}

      {/* Aviso de invitación cuando se intenta llamar/videollamar a un contacto sin cuenta registrada en Wesxapp */}
      {invitePromptState && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-amber-400/50 bg-neutral-950/95 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2 text-amber-300 font-mono font-bold text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {invitePromptState.isVideo ? 'Videollamada' : 'Llamada'} requiere cuenta en Wesxapp
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInvitePromptState(null)}
                className="p-1 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-200 leading-relaxed">
              <strong className="text-white">{invitePromptState.contact.name}</strong> aún no tiene
              una cuenta registrada ni sesión activa en esta app. Por mensaje sí puedes escribirle,
              pero para hacer llamadas o videollamadas se envió un{' '}
              <strong className="text-[#00ff66]">mensaje de invitación</strong> para que entre a la
              plataforma y presione el botón con el texto:
            </p>

            <div className="flex items-center justify-center py-1">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-500 text-black font-mono font-extrabold text-sm shadow-[0_0_16px_rgba(0,255,102,0.45)]">
                <MessageSquare className="w-4 h-4" />
                <span>wex</span>
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-black/70 border border-emerald-500/35 text-[11px] text-emerald-100 leading-relaxed">
              {invitePromptState.inviteMessage}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(invitePromptState.inviteMessage);
                  setInviteCopied(true);
                  window.setTimeout(() => setInviteCopied(false), 2000);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {inviteCopied ? (
                  <Check className="w-3.5 h-3.5 text-[#00ff66]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{inviteCopied ? 'Invitación copiada' : 'Copiar invitación'}</span>
              </button>

              {invitePromptState.contact.phone && (
                <a
                  href={`https://wa.me/${invitePromptState.contact.phone.replace(
                    /[^0-9]/g,
                    ''
                  )}?text=${encodeURIComponent(invitePromptState.inviteMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Enviar por WhatsApp</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveContactId(invitePromptState.contact.id);
                  setIsChatOpen(true);
                  setInvitePromptState(null);
                }}
                className="w-full py-2 px-3 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-[#00ff66]/45 text-[#00ff66] font-mono text-xs cursor-pointer"
              >
                Ver invitación enviada en el chat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Direct Chat / Add Phone Number Modal (wa.me) */}
      <DirectChatModal
        isOpen={isDirectChatOpen}
        onClose={() => setIsDirectChatOpen(false)}
        userPhone={userPhone}
        existingPhones={existingPhones}
        onAddContactAndOpenChat={handleAddContactAndOpenChat}
      />

      {/* Stories / Status Viewer Modal */}
      <StatusViewerModal
        statuses={[]}
        initialIndex={0}
        isOpen={isStatusOpen}
        onClose={() => setIsStatusOpen(false)}
      />

      {/* Call Modal (logs real Wesxapp calls on hangup) */}
      <CallModal
        contact={callState.targetContact || activeContact}
        isVideo={callState.isVideo}
        isOpen={callState.open}
        onClose={() => setCallState({ open: false, isVideo: false, targetContact: null })}
        onCallEnded={handleCallEnded}
      />

      {/* Press-and-Hold Contact Action Modal (Eliminar / Enviar a...) */}
      <ContactLongPressActionModal
        contact={mergedContacts.find((c) => c.id === longPressContactId) || null}
        allContacts={mergedContacts}
        onClose={() => setLongPressContactId(null)}
        onDeleteContact={handleDeleteContact}
        onSendToWesxappContact={handleSendContactCardToWesxapp}
        onOpenContactChat={(contactId) => handleSelectContact(contactId)}
      />
    </div>
  );
};
