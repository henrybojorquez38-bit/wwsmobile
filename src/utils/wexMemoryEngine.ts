// Real in-memory RAM cache + Browser/OS Cookie & Storage controller for Wesxapp (wex)
// Strictly separated from LDtel storage keys and zero demo/seed records.

export interface WexCallRecord {
  id: string;
  contactId: string;
  contactName: string;
  phone: string;
  isVideo: boolean;
  direction: 'outgoing' | 'incoming';
  durationSeconds: number;
  startedAt: string;
  endedAt: string;
  notes?: string;
}

export interface WexMemorySettings {
  syncCookiesEnabled: boolean;
  ramCacheEnabled: boolean;
  maxCallRecords: 50 | 100 | 250;
}

export interface WexMemoryTelemetry {
  ramEntriesCount: number;
  ramEstimatedBytes: number;
  wexCallHistoryCount: number;
  wexStorageBytes: number;
  ldtelStorageBytes: number;
  deviceCookiesCount: number;
  deviceCookiesBytes: number;
  wexCookieActive: boolean;
  wexCookieValuePreview: string;
  deviceRamGb: number | null;
  jsHeapUsedBytes: number | null;
  jsHeapLimitBytes: number | null;
  storageUsageBytes: number | null;
  storageQuotaBytes: number | null;
  lastRamSyncAt: string;
}

export const WEX_CALL_HISTORY_KEY = 'wex_call_history_v1';
export const WEX_MEMORY_SETTINGS_KEY = 'wex_memory_settings_v1';
export const WEX_CALLS_COOKIE_NAME = 'wex_calls_meta';
export const WEX_MEM_COOKIE_NAME = 'wex_mem_ctrl';

const DEFAULT_MEMORY_SETTINGS: WexMemorySettings = {
  syncCookiesEnabled: true,
  ramCacheEnabled: true,
  maxCallRecords: 100,
};

// Fast in-memory RAM Cache (avoids repeated JSON.parse/localStorage disk reads during navigation)
const ramCache = new Map<string, unknown>();
let lastRamSyncTimestamp = '';

function measureUtf8Bytes(text: string): number {
  try {
    return new Blob([text]).size;
  } catch {
    return text.length * 2;
  }
}

export function formatBytesCompact(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes)) return 'No disponible';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatCallDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function loadWexMemorySettings(): WexMemorySettings {
  if (ramCache.has(WEX_MEMORY_SETTINGS_KEY)) {
    return ramCache.get(WEX_MEMORY_SETTINGS_KEY) as WexMemorySettings;
  }
  try {
    const raw = localStorage.getItem(WEX_MEMORY_SETTINGS_KEY);
    if (!raw) {
      ramCache.set(WEX_MEMORY_SETTINGS_KEY, DEFAULT_MEMORY_SETTINGS);
      return DEFAULT_MEMORY_SETTINGS;
    }
    const parsed = JSON.parse(raw) as Partial<WexMemorySettings>;
    const merged: WexMemorySettings = {
      syncCookiesEnabled: parsed.syncCookiesEnabled ?? true,
      ramCacheEnabled: parsed.ramCacheEnabled ?? true,
      maxCallRecords:
        parsed.maxCallRecords === 50 || parsed.maxCallRecords === 250
          ? parsed.maxCallRecords
          : 100,
    };
    ramCache.set(WEX_MEMORY_SETTINGS_KEY, merged);
    return merged;
  } catch {
    return DEFAULT_MEMORY_SETTINGS;
  }
}

export function saveWexMemorySettings(next: WexMemorySettings): void {
  if (next.ramCacheEnabled) {
    ramCache.set(WEX_MEMORY_SETTINGS_KEY, next);
  } else {
    ramCache.clear();
  }
  try {
    localStorage.setItem(WEX_MEMORY_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write error
  }
  if (!next.syncCookiesEnabled) {
    clearWexDeviceCookies();
  } else {
    const currentCalls = loadWexCallHistory();
    syncWexDeviceCookies(currentCalls, next);
  }
}

export function loadWexCallHistory(): WexCallRecord[] {
  const settings = loadWexMemorySettings();
  if (settings.ramCacheEnabled && ramCache.has(WEX_CALL_HISTORY_KEY)) {
    return ramCache.get(WEX_CALL_HISTORY_KEY) as WexCallRecord[];
  }
  try {
    const raw = localStorage.getItem(WEX_CALL_HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as WexCallRecord[]) : [];
    const safeList = Array.isArray(parsed) ? parsed : [];
    if (settings.ramCacheEnabled) {
      ramCache.set(WEX_CALL_HISTORY_KEY, safeList);
      lastRamSyncTimestamp = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    }
    return safeList;
  } catch {
    return [];
  }
}

export function saveWexCallHistory(records: WexCallRecord[]): WexCallRecord[] {
  const settings = loadWexMemorySettings();
  const trimmed = records.slice(0, settings.maxCallRecords);

  if (settings.ramCacheEnabled) {
    ramCache.set(WEX_CALL_HISTORY_KEY, trimmed);
    lastRamSyncTimestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  try {
    localStorage.setItem(WEX_CALL_HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // If quota is tight, trim further and retry
    try {
      const compact = trimmed.slice(0, 25);
      localStorage.setItem(WEX_CALL_HISTORY_KEY, JSON.stringify(compact));
    } catch {
      // Ignore unrecoverable storage error
    }
  }

  if (settings.syncCookiesEnabled) {
    syncWexDeviceCookies(trimmed, settings);
  }

  return trimmed;
}

export function readCookieMap(): Record<string, string> {
  if (typeof document === 'undefined' || !document.cookie) return {};
  const result: Record<string, string> = {};
  const pairs = document.cookie.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = pair.slice(0, eqIdx).trim();
    const val = pair.slice(eqIdx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

export function syncWexDeviceCookies(
  calls: WexCallRecord[],
  settings: WexMemorySettings = loadWexMemorySettings()
): void {
  if (typeof document === 'undefined' || !settings.syncCookiesEnabled) return;

  const latest = calls[0];
  const callsMetaPayload = JSON.stringify({
    total: calls.length,
    lastContact: latest ? latest.contactName.slice(0, 24) : '',
    lastAt: latest ? latest.endedAt : '',
    scope: 'wex_only',
  });

  const memPayload = JSON.stringify({
    ram: settings.ramCacheEnabled ? 1 : 0,
    max: settings.maxCallRecords,
    ts: Date.now(),
  });

  const maxAgeSeconds = 60 * 60 * 24 * 30; // 30 days persistent cookie on device browser
  const secureFlag =
    typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';

  document.cookie = `${WEX_CALLS_COOKIE_NAME}=${encodeURIComponent(
    callsMetaPayload
  )}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
  document.cookie = `${WEX_MEM_COOKIE_NAME}=${encodeURIComponent(
    memPayload
  )}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
}

export function clearWexDeviceCookies(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${WEX_CALLS_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  document.cookie = `${WEX_MEM_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

export function warmWexRamCache(key: string, value: unknown): void {
  const settings = loadWexMemorySettings();
  if (!settings.ramCacheEnabled) return;
  ramCache.set(key, value);
  lastRamSyncTimestamp = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function optimizeWexRamCache(): number {
  const settings = loadWexMemorySettings();
  const calls = loadWexCallHistory().slice(0, settings.maxCallRecords);
  ramCache.clear();
  if (settings.ramCacheEnabled) {
    ramCache.set(WEX_MEMORY_SETTINGS_KEY, settings);
    ramCache.set(WEX_CALL_HISTORY_KEY, calls);
    // Warm up Wesxapp contacts & chat messages in RAM as well
    try {
      const contactsRaw = localStorage.getItem('wwsmobile_custom_contacts');
      if (contactsRaw) ramCache.set('wwsmobile_custom_contacts', JSON.parse(contactsRaw));
      const msgsRaw = localStorage.getItem('wwsmobile_chat_messages');
      if (msgsRaw) ramCache.set('wwsmobile_chat_messages', JSON.parse(msgsRaw));
    } catch {
      // Ignore parse errors
    }
    lastRamSyncTimestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }
  return ramCache.size;
}

export async function collectWexMemoryTelemetry(
  callHistoryCount: number
): Promise<WexMemoryTelemetry> {
  // Measure RAM cache bytes
  let ramBytes = 0;
  ramCache.forEach((value, key) => {
    try {
      ramBytes += measureUtf8Bytes(key) + measureUtf8Bytes(JSON.stringify(value));
    } catch {
      ramBytes += key.length * 2;
    }
  });

  // Measure localStorage strictly split between Wesxapp (wex) vs LDtel
  let wexStorageBytes = 0;
  let ldtelStorageBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (!k) continue;
      const v = localStorage.getItem(k) || '';
      const entryBytes = measureUtf8Bytes(k) + measureUtf8Bytes(v);
      if (k.startsWith('wesxapp_chatld') || k.startsWith('wesxapp_ldtel')) {
        ldtelStorageBytes += entryBytes;
      } else if (
        k.startsWith('wex_') ||
        k.startsWith('wwsmobile_') ||
        k.startsWith('wesxapp_wex')
      ) {
        wexStorageBytes += entryBytes;
      }
    }
  } catch {
    // Ignore storage inspection error
  }

  // Real device cookies inspection
  const cookieMap = readCookieMap();
  const rawCookieString = typeof document !== 'undefined' ? document.cookie || '' : '';
  const wexCookieVal = cookieMap[WEX_CALLS_COOKIE_NAME] || '';

  // Real browser RAM & JS Heap APIs (honest null when unsupported by browser)
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : undefined;
  const deviceRamGb =
    nav && typeof nav.deviceMemory === 'number' && Number.isFinite(nav.deviceMemory)
      ? nav.deviceMemory
      : null;

  const perf =
    typeof performance !== 'undefined'
      ? (performance as Performance & {
          memory?: { usedJSHeapSize?: number; jsHeapSizeLimit?: number };
        })
      : undefined;
  const jsHeapUsedBytes =
    perf?.memory && typeof perf.memory.usedJSHeapSize === 'number'
      ? perf.memory.usedJSHeapSize
      : null;
  const jsHeapLimitBytes =
    perf?.memory && typeof perf.memory.jsHeapSizeLimit === 'number'
      ? perf.memory.jsHeapSizeLimit
      : null;

  let storageUsageBytes: number | null = null;
  let storageQuotaBytes: number | null = null;
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      if (typeof estimate.usage === 'number') storageUsageBytes = estimate.usage;
      if (typeof estimate.quota === 'number') storageQuotaBytes = estimate.quota;
    } catch {
      // Ignore estimate failure
    }
  }

  return {
    ramEntriesCount: ramCache.size,
    ramEstimatedBytes: ramBytes,
    wexCallHistoryCount: callHistoryCount,
    wexStorageBytes,
    ldtelStorageBytes,
    deviceCookiesCount: Object.keys(cookieMap).length,
    deviceCookiesBytes: measureUtf8Bytes(rawCookieString),
    wexCookieActive: Boolean(cookieMap[WEX_CALLS_COOKIE_NAME] || cookieMap[WEX_MEM_COOKIE_NAME]),
    wexCookieValuePreview: wexCookieVal,
    deviceRamGb,
    jsHeapUsedBytes,
    jsHeapLimitBytes,
    storageUsageBytes,
    storageQuotaBytes,
    lastRamSyncAt: lastRamSyncTimestamp || 'Sin sincronizar aún',
  };
}
