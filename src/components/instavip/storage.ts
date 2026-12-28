import {
  InstavipBgTheme,
  InstavipComment,
  InstavipDirectMessage,
  InstavipDirectThread,
  InstavipNotification,
  InstavipPost,
  InstavipProfile,
  InstavipStory,
  ExternalChannelMessage,
} from './types';

// LocalStorage keys (real local persistence, zero seed/demo data)
export const INSTAVIP_KEYS = {
  profile: 'instavip_profile',
  posts: 'instavip_posts',
  stories: 'instavip_stories',
  comments: 'instavip_comments',
  likedIds: 'instavip_liked_ids',
  savedIds: 'instavip_saved_ids',
  notifications: 'instavip_notifications',
  dmThreads: 'instavip_dm_threads',
  dmMessages: 'instavip_dm_messages',
  externalMessages: 'instavip_external_messages',
  bgTheme: 'instavip_bg_theme',
} as const;

export const DEFAULT_INSTAVIP_PROFILE: InstavipProfile = {
  name: '',
  username: '',
  bio: '',
  website: '',
  avatarMediaId: undefined,
};

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function loadInstavipBg(): InstavipBgTheme {
  const raw = loadJson<string>(INSTAVIP_KEYS.bgTheme, 'matrix-rainbow');
  if (
    raw === 'original-green' ||
    raw === 'matrix-rainbow' ||
    raw === 'neon-hearts' ||
    raw === 'sunset-waves'
  ) {
    return raw;
  }
  return 'matrix-rainbow';
}

export function saveInstavipInitials(): {
  profile: InstavipProfile;
  posts: InstavipPost[];
  stories: InstavipStory[];
  comments: InstavipComment[];
  likedIds: string[];
  savedIds: string[];
  notifications: InstavipNotification[];
  dmThreads: InstavipDirectThread[];
  dmMessages: InstavipDirectMessage[];
  externalMessages: ExternalChannelMessage[];
  bgTheme: InstavipBgTheme;
} {
  return {
    profile: loadJson(INSTAVIP_KEYS.profile, DEFAULT_INSTAVIP_PROFILE),
    posts: loadJson(INSTAVIP_KEYS.posts, []),
    stories: loadJson(INSTAVIP_KEYS.stories, []),
    comments: loadJson(INSTAVIP_KEYS.comments, []),
    likedIds: loadJson(INSTAVIP_KEYS.likedIds, []),
    savedIds: loadJson(INSTAVIP_KEYS.savedIds, []),
    notifications: loadJson(INSTAVIP_KEYS.notifications, []),
    dmThreads: loadJson(INSTAVIP_KEYS.dmThreads, []),
    dmMessages: loadJson(INSTAVIP_KEYS.dmMessages, []),
    externalMessages: loadJson(INSTAVIP_KEYS.externalMessages, []),
    bgTheme: loadInstavipBg(),
  };
}

// IndexedDB for real persistent images & videos (survives reloads without hitting localStorage 5MB limit)
const DB_NAME = 'wesxapp_instavip_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media';

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function putMediaBlob(id: string, blob: Blob): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getMediaBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(id: string): Promise<void> {
  try {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

// Helper to resolve real contacts from WhatsApp (wex) and Telegram (LDtel) stored in Wesxapp
export interface UnifiedExternalContact {
  id: string;
  channel: 'whatsapp' | 'telegram';
  name: string;
  recipient: string; // phone for WhatsApp, username for Telegram
}

export function loadWesxappExternalContacts(): UnifiedExternalContact[] {
  const list: UnifiedExternalContact[] = [];
  try {
    const rawWa = localStorage.getItem('wwsmobile_custom_contacts');
    if (rawWa) {
      const waList = JSON.parse(rawWa) as Array<{ id: string; name: string; phone?: string }>;
      for (const c of waList) {
        const cleanPhone = (c.phone || '').replace(/[^0-9]/g, '');
        if (c.name && cleanPhone) {
          list.push({ id: `wa-${c.id}`, channel: 'whatsapp', name: c.name, recipient: cleanPhone });
        }
      }
    }
  } catch {}
  try {
    const rawTg = localStorage.getItem('wesxapp_ldtel_telegram_profile');
    if (rawTg) {
      const tg = JSON.parse(rawTg) as {
        contacts?: Array<{ id: string; name: string; username: string }>;
        bots?: Array<{ id: string; name: string; username: string }>;
      };
      for (const c of tg.contacts || []) {
        const handle = (c.username || '').replace(/^@+/, '').trim();
        if (handle) {
          list.push({ id: `tg-${c.id}`, channel: 'telegram', name: c.name || `@${handle}`, recipient: handle });
        }
      }
      for (const b of tg.bots || []) {
        const handle = (b.username || '').replace(/^@+/, '').trim();
        if (handle) {
          list.push({ id: `tgb-${b.id}`, channel: 'telegram', name: b.name || `@${handle}`, recipient: handle });
        }
      }
    }
  } catch {}
  return list;
}

export function buildExternalMessageUrl(
  channel: 'whatsapp' | 'telegram',
  recipient: string,
  text: string
): string {
  if (channel === 'whatsapp') {
    const digits = recipient.replace(/[^0-9]/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  const handle = recipient.replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '');
  return handle ? `https://t.me/${handle}` : `https://t.me/share/url?text=${encodeURIComponent(text)}`;
}
