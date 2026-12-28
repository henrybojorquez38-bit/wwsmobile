export type InstavipTab = 'feed' | 'explore' | 'reels' | 'messages' | 'profile';

export type InstavipBgTheme =
  | 'original-green'
  | 'matrix-rainbow'
  | 'neon-hearts'
  | 'sunset-waves';

export interface InstavipBgOption {
  id: InstavipBgTheme;
  label: string;
  description: string;
  preview: string;
}

export const INSTAVIP_BG_OPTIONS: InstavipBgOption[] = [
  {
    id: 'original-green',
    label: 'Original verde neón',
    description: 'Estilo base de Wesxapp con acentos rosa-violeta-naranja',
    preview: 'linear-gradient(135deg,#02140c,#064e3b,#00ff66)',
  },
  {
    id: 'matrix-rainbow',
    label: 'Lluvia Matrix neón',
    description: 'Código cayendo en degradado rosa-violeta-naranja',
    preview: 'linear-gradient(135deg,#ec4899,#8b5cf6,#f97316)',
  },
  {
    id: 'neon-hearts',
    label: 'Corazones neón',
    description: 'Corazones luminosos flotando en ambiente social',
    preview: 'linear-gradient(135deg,#f43f5e,#c026d3,#4c0519)',
  },
  {
    id: 'sunset-waves',
    label: 'Olas atardecer neón',
    description: 'Olas animadas naranja, rosa, violeta y azul',
    preview: 'linear-gradient(135deg,#f97316,#ec4899,#6366f1)',
  },
];

export interface InstavipProfile {
  name: string;
  username: string;
  bio: string;
  website: string;
  avatarMediaId?: string;
}

export interface InstavipComment {
  id: string;
  postId: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface InstavipPost {
  id: string;
  kind: 'post' | 'reel';
  mediaId: string;
  mediaType: 'image' | 'video';
  caption: string;
  location?: string;
  tags: string[];
  authorName: string;
  authorHandle: string;
  createdAt: string;
  likes: number;
  shares: number;
}

export interface InstavipStory {
  id: string;
  mediaId: string;
  mediaType: 'image' | 'video';
  caption: string;
  authorName: string;
  authorHandle: string;
  createdAt: string;
}

export interface InstavipNotification {
  id: string;
  action: 'post' | 'reel' | 'story' | 'like' | 'comment' | 'save' | 'share' | 'message' | 'profile' | 'theme';
  text: string;
  timestamp: string;
  read: boolean;
}

export interface InstavipDirectThread {
  id: string;
  name: string;
  handle: string;
  updatedAt: string;
}

export interface InstavipDirectMessage {
  id: string;
  threadId: string;
  sender: 'me';
  text: string;
  timestamp: string;
  status: 'guardado';
  sharedPostId?: string;
}

export interface ExternalChannelMessage {
  id: string;
  channel: 'whatsapp' | 'telegram';
  contactName: string;
  recipient: string; // phone digits or telegram username
  text: string;
  timestamp: string;
  status: 'guardado' | 'enlace_abierto';
  externalUrl: string;
}
