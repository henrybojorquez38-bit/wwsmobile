export type AppView = 'home' | 'seta' | 'whatsapp' | 'chatld' | 'chromium' | 'intent' | 'settings' | 'sistemobile' | 'wwsmobile-sx' | 'inbox' | 'instavip' | 'gia-muse';

export type SetaTool =
  | 'general'
  | 'imagine'
  | 'search'
  | 'code'
  | 'voice'
  | 'rewrite'
  | 'summarize'
  | 'soul'
  | 'story'
  | 'benchmark';

export interface GroundingSource {
  title: string;
  url: string;
  domain: string;
}

export interface SetaMessage {
  id: string;
  sender: 'user' | 'seta';
  text: string;
  timestamp: string;
  tool?: SetaTool;
  sources?: GroundingSource[];
  metadata?: {
    imageUrl?: string;
    imagePrompt?: string;
    isAnimated?: boolean;
    style?: string;
    codeSnippet?: {
      language: string;
      code: string;
    };
    audioText?: string;
    confidence?: string;
  };
}

export interface ChatContact {
  id: string;
  name: string;
  avatar: string;
  whatsappAvatar?: string;
  wesxappAvatar?: string;
  hasWesxappAccount?: boolean;
  keepWhatsappPhoto?: boolean;
  isAi?: boolean;
  status: 'online' | 'offline' | 'typing';
  lastSeen?: string;
  about?: string;
  unreadCount?: number;
  phone?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  isAudio?: boolean;
  audioDuration?: string;
  audioUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  gifUrl?: string;
  stickerUrl?: string;
  fileAttachment?: {
    name: string;
    size: number;
    mimeType: string;
    dataUrl: string;
  };
  expiresAt?: number;
  codeSnippet?: string;
  reactions?: string[];
}

export interface WhatsAppStatus {
  id: string;
  author: string;
  avatar: string;
  timestamp: string;
  type: 'image' | 'text';
  content: string;
  caption?: string;
  viewed: boolean;
}

export interface MatrixSettings {
  speed: number;
  density: number;
  glow: 'subtle' | 'vivid' | 'ultra';
  color: 'neon-green' | 'cyber-emerald' | 'electric-cyan';
  showCircuits: boolean;
  paused: boolean;
}

export interface InboxMessage {
  id: string;
  from: string;
  subject: string;
  body: string;
  timestamp: string;
  read: boolean;
  type: 'welcome' | 'security' | 'system';
  actionLabel?: string;
}

export interface AccountHistoryItem {
  id: string;
  event: string;
  detail: string;
  timestamp: string;
}

export interface MsndigitalAccount {
  email: string;
  password?: string;
  isLoggedIn: boolean;
  isNewToWwsmobile: boolean;
  phoneNumber: string;
  phoneVerified: boolean;
  aiHandle: string; // e.g. "whatsapp" -> renders as whatsapp@wwsmobile.ai
  aiHandleConfirmed: boolean;
  createdAt: string;
  inbox: InboxMessage[];
  history: AccountHistoryItem[];
}

export interface MemoryEntry {
  id: string;
  category: 'Facts' | 'Preferences' | 'Commitments';
  content: string;
  updatedAt: string;
}

export interface SoulDirective {
  id: string;
  title: string;
  rule: string;
}

export interface IdentityConfig {
  name: string;
  character: string;
  vibe: string;
  emoji: string;
}

export interface SocialNetworkPost {
  id: string;
  authorHandle: string;
  authorName: string;
  badge: string;
  content: string;
  timestamp: string;
  likes: number;
  isBot?: boolean;
}
