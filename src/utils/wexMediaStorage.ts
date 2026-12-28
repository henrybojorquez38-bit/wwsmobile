import { useEffect, useState } from 'react';

export const WEX_IDB_PREFIX = 'idb-wex://';

const DB_NAME = 'wesxapp_wex_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media';

const objectUrlCache = new Map<string, string>();
const pendingReads = new Map<string, Promise<string>>();

function openWexMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Error abriendo IndexedDB'));
  });
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('No se pudo leer el archivo'));
    };
    reader.onerror = () => reject(reader.error || new Error('Error leyendo archivo'));
    reader.readAsDataURL(blob);
  });
}

export async function saveWexMediaBlob(blob: Blob, prefix = 'media'): Promise<string> {
  const id = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const uri = `${WEX_IDB_PREFIX}${id}`;
  const objectUrl = URL.createObjectURL(blob);
  objectUrlCache.set(uri, objectUrl);

  try {
    const db = await openWexMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Error guardando archivo'));
    });
    return uri;
  } catch {
    // Fallback to Data URL for small files if IndexedDB is blocked
    if (blob.size <= 3 * 1024 * 1024) {
      try {
        return await readBlobAsDataUrl(blob);
      } catch {
        return uri;
      }
    }
    return uri;
  }
}

export function resolveWexMediaSync(src?: string): string {
  if (!src) return '';
  if (!src.startsWith(WEX_IDB_PREFIX)) return src;
  return objectUrlCache.get(src) || '';
}

export async function loadWexMediaUrl(src?: string): Promise<string> {
  if (!src) return '';
  if (!src.startsWith(WEX_IDB_PREFIX)) return src;

  const cached = objectUrlCache.get(src);
  if (cached) return cached;

  const existingRead = pendingReads.get(src);
  if (existingRead) return existingRead;

  const id = src.slice(WEX_IDB_PREFIX.length);
  const promise = (async () => {
    try {
      const db = await openWexMediaDb();
      const blob = await new Promise<Blob | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve((req.result as Blob) || null);
        req.onerror = () => reject(req.error);
      });
      if (!blob) return '';
      const url = URL.createObjectURL(blob);
      objectUrlCache.set(src, url);
      return url;
    } catch {
      return '';
    } finally {
      pendingReads.delete(src);
    }
  })();

  pendingReads.set(src, promise);
  return promise;
}

export function useWexMediaUrl(src?: string): string {
  const [resolved, setResolved] = useState<string>(() => resolveWexMediaSync(src));

  useEffect(() => {
    let active = true;
    if (!src) {
      setResolved('');
      return () => {
        active = false;
      };
    }

    const syncVal = resolveWexMediaSync(src);
    if (syncVal) {
      setResolved(syncVal);
      return () => {
        active = false;
      };
    }

    void loadWexMediaUrl(src).then((url) => {
      if (active) setResolved(url);
    });

    return () => {
      active = false;
    };
  }, [src]);

  return resolved;
}

export function formatBytesLabel(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
