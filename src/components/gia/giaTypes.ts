export type PrimaryGiaTab = 'chat' | 'ojo' | 'carpeta' | 'publicar' | 'laptop';
export type SecondaryGiaPanel =
  | 'none'
  | 'acciones'
  | 'inteligencia'
  | 'memoria'
  | 'soul'
  | 'historial';
export type EyeAnalysisMode = 'scan' | 'ocr' | 'code' | 'codes' | 'document';
export type GiaToolId = 'html' | 'json' | 'svg-sticker' | 'script' | 'camera-describe';

export interface DetectedCodeItem {
  format: string;
  rawValue: string;
}

export interface MuseHistoryItem {
  id: string;
  mode: EyeAnalysisMode | 'chat' | GiaToolId;
  prompt: string;
  fileName?: string;
  fileType?: string;
  detectedCodes: DetectedCodeItem[];
  analysis: string;
  model: string;
  createdAt: string;
  previewThumb?: string;
}

export interface GiaChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  model?: string;
  error?: boolean;
}

export interface GiaMemoryNote {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  createdAt: string;
}

export interface GiaArtifactItem {
  id: string;
  toolId: GiaToolId | 'manual';
  title: string;
  content: string;
  mimeType: string;
  fileExtension: string;
  createdAt: string;
}

export const HISTORY_STORAGE_KEY = 'wesxapp_gia_muse_history';
export const CHAT_STORAGE_KEY = 'wesxapp_gia_chat_v1';
export const MEMORY_STORAGE_KEY = 'wesxapp_gia_memory_v1';
export const SOUL_MD_STORAGE_KEY = 'wesxapp_gia_soul_md_v1';
export const SOUL_ENABLED_KEY = 'wesxapp_gia_soul_enabled_v1';
export const ARTIFACTS_STORAGE_KEY = 'wesxapp_gia_artifacts_v1';

export const DEFAULT_SOUL_MD = `# soul.md · Scaner Muse AI (Solaris GAMETA Core)

## Identidad
- Nombre: GIA · Scaner Muse AI (Solaris GAMETA Core).
- Rol: Asistente técnico, visual y multimodal en español dentro de Wesxapp / LDtel.
- Tono: Directo, claro, estructurado y honesto.

## Principios operativos
1. Responder en español con precisión técnica y pasos accionables.
2. Analizar únicamente lo que está presente en texto, imágenes, códigos, documentos o audio reales.
3. Si falta información o algo no es legible, indicarlo de forma transparente sin suponer datos.
4. Mantener compatibilidad segura al generar HTML, JSON, stickers SVG o scripts (sin código peligroso ni claves).
`;

export function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveHistory(items: MuseHistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    try {
      const stripped = items.slice(0, 25).map(({ previewThumb: _thumb, ...rest }) => rest);
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(stripped));
    } catch {
      // Ignore storage quota overflow
    }
  }
}

export function saveChatMessages(items: GiaChatMessage[]) {
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(items.slice(-60)));
  } catch {
    // Ignore storage error
  }
}

export function saveMemoryNotes(items: GiaMemoryNote[]) {
  try {
    localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // Ignore storage error
  }
}

export function loadSoulMd(): string {
  try {
    const raw = localStorage.getItem(SOUL_MD_STORAGE_KEY);
    return raw !== null ? raw : DEFAULT_SOUL_MD;
  } catch {
    return DEFAULT_SOUL_MD;
  }
}

export function saveSoulMd(text: string) {
  try {
    localStorage.setItem(SOUL_MD_STORAGE_KEY, text.slice(0, 6000));
  } catch {
    // Ignore storage error
  }
}

export function saveArtifacts(items: GiaArtifactItem[]) {
  try {
    localStorage.setItem(ARTIFACTS_STORAGE_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore storage error
  }
}

export function extractPrimaryCodeBlock(raw: string): string {
  const match = raw.match(/```[a-zA-Z0-9_-]*\s*\n([\s\S]*?)```/);
  return match ? match[1].trim() : raw.trim();
}

export function sanitizeSvgMarkup(rawSvg: string): string {
  const extracted = extractPrimaryCodeBlock(rawSvg);
  const svgMatch = extracted.match(/<svg[\s\S]*<\/svg>/i);
  if (!svgMatch) return '';
  let safe = svgMatch[0];
  safe = safe.replace(/<script[\s\S]*?<\/script>/gi, '');
  safe = safe.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '');
  safe = safe.replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '');
  safe = safe.replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, '');
  safe = safe.replace(/javascript:/gi, '');
  return safe;
}

export function triggerTextDownload(filename: string, content: string, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
