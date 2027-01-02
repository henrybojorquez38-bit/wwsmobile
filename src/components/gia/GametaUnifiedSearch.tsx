import React, { useMemo, useState, useEffect } from 'react';
import {
  Search,
  MessageSquare,
  Bot,
  Users,
  Megaphone,
  User,
  Sparkles,
  X,
  ArrowRight,
} from 'lucide-react';
import { ChatContact } from '../../types';
import {
  getCachedSyncedContacts,
  subscribeSyncedContacts,
  SyncedGoogleContact,
} from '../../utils/googleContactsSync';

interface StoredLDtelEntry {
  id: string;
  name: string;
  handle: string;
  type: 'channel' | 'group' | 'bot' | 'contact';
  description?: string;
}

type SearchScope = 'all' | 'wex' | 'ldtel';

interface GametaUnifiedSearchProps {
  onOpenWexContact?: (contactId: string) => void;
  onOpenLDtelChannel?: (channelId?: string, query?: string) => void;
  onSendToGiaChat?: (query: string) => void;
}

const AndroidWhiteIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
  </svg>
);

const LEGACY_DEMO_CONTACT_IDS = new Set([
  'seta-ai',
  'sofia-valenzuela',
  'chromium-core',
  'carlos-mendez',
  'lucia-tanaka',
]);

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const GametaUnifiedSearch: React.FC<GametaUnifiedSearchProps> = ({
  onOpenWexContact,
  onOpenLDtelChannel,
  onSendToGiaChat,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [syncedContacts, setSyncedContacts] = useState<SyncedGoogleContact[]>(() =>
    getCachedSyncedContacts()
  );

  useEffect(() => subscribeSyncedContacts(setSyncedContacts), []);

  const wexContacts = useMemo(() => {
    const saved = readJson<ChatContact[]>('wwsmobile_custom_contacts', []).filter(
      (c) => !LEGACY_DEMO_CONTACT_IDS.has(c.id)
    );
    const seenPhones = new Set(
      saved.map((c) => (c.phone || '').replace(/[^0-9]/g, '')).filter(Boolean)
    );
    const combined: Array<{ id: string; name: string; phone: string }> = saved.map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone || '',
    }));
    for (const sc of syncedContacts) {
      const normalized = (sc.phone || '').replace(/[^0-9]/g, '');
      if (normalized && seenPhones.has(normalized)) continue;
      const gId = `gsync-${sc.resourceName.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
      combined.push({
        id: gId,
        name: sc.name,
        phone: sc.phone || '',
      });
    }
    return combined;
  }, [syncedContacts, query]);

  const ldtelEntries = useMemo(() => {
    return readJson<StoredLDtelEntry[]>('wesxapp_ldtel_custom_channels', []);
  }, [query]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingWex = useMemo(() => {
    if (scope === 'ldtel' || !normalizedQuery) return [];
    return wexContacts
      .filter(
        (c) =>
          c.name.toLowerCase().includes(normalizedQuery) ||
          c.phone.toLowerCase().includes(normalizedQuery)
      )
      .slice(0, 6);
  }, [wexContacts, normalizedQuery, scope]);

  const matchingLdtel = useMemo(() => {
    if (scope === 'wex' || !normalizedQuery) return [];
    return ldtelEntries
      .filter(
        (item) =>
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.handle.toLowerCase().includes(normalizedQuery) ||
          (item.description || '').toLowerCase().includes(normalizedQuery)
      )
      .slice(0, 6);
  }, [ldtelEntries, normalizedQuery, scope]);

  const hasResults = matchingWex.length > 0 || matchingLdtel.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      onOpenLDtelChannel?.(undefined, '');
      return;
    }
    if (scope === 'ldtel') {
      onOpenLDtelChannel?.(undefined, trimmed);
      return;
    }
    if (scope === 'wex' && matchingWex[0]) {
      onOpenWexContact?.(matchingWex[0].id);
      return;
    }
    if (matchingWex[0] && onOpenWexContact) {
      onOpenWexContact(matchingWex[0].id);
      return;
    }
    if (matchingLdtel[0] && onOpenLDtelChannel) {
      onOpenLDtelChannel(matchingLdtel[0].id, trimmed);
      return;
    }
    onOpenLDtelChannel?.(undefined, trimmed);
  };

  const getLdtelIcon = (type: StoredLDtelEntry['type']) => {
    if (type === 'bot') return <Bot className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
    if (type === 'group') return <Users className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
    if (type === 'channel') return <Megaphone className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
    return <User className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
  };

  return (
    <div className="mt-3.5 pt-3 border-t border-amber-500/20 space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        {/* Combined Search Bar: wexigram + LDtel + bots */}
        <form onSubmit={handleSubmit} className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar usuarios wex, LDtel, bots y canales..."
            aria-label="Buscador combinado de usuarios wex, LDtel y bots"
            className="w-full min-h-[42px] pl-10 pr-10 py-2 rounded-full bg-[#120e08]/95 border border-amber-500/40 focus:border-amber-300 text-xs sm:text-sm text-amber-50 placeholder-neutral-400 focus:outline-none shadow-[0_0_16px_rgba(245,158,11,0.12)] transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-neutral-400 hover:text-white cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        {/* Moved LDtel Globe -> renamed "superbots AI" */}
        <button
          type="button"
          onClick={() => onOpenLDtelChannel?.(undefined, query.trim())}
          className="min-h-[42px] pl-1.5 pr-4 py-1 rounded-full bg-gradient-to-r from-sky-500/90 via-cyan-500/85 to-sky-600/90 hover:brightness-110 border-2 border-slate-100/85 text-white flex items-center gap-2 shrink-0 cursor-pointer shadow-[0_0_18px_rgba(56,189,248,0.42)] transition-all hover:scale-[1.02]"
          title="Abrir superbots AI (LDtel: usuarios, bots, grupos y canales)"
          aria-label="Abrir superbots AI"
        >
          <span className="w-8 h-8 rounded-full bg-sky-950/65 border border-white/60 flex items-center justify-center shrink-0">
            <AndroidWhiteIcon className="w-4 h-4 text-white" />
          </span>
          <span className="text-xs font-mono font-extrabold tracking-wide whitespace-nowrap">
            superbots AI
          </span>
        </button>
      </div>

      {/* Unified Scope Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: 'all', label: 'Todo' },
            { id: 'wex', label: 'Usuarios wex' },
            { id: 'ldtel', label: 'LDtel / bots' },
          ] as Array<{ id: SearchScope; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setScope(item.id)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer border ${
              scope === item.id
                ? item.id === 'wex'
                  ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/70'
                  : item.id === 'ldtel'
                  ? 'bg-sky-500/20 text-sky-200 border-sky-400/70'
                  : 'bg-amber-500/25 text-amber-200 border-amber-400/75'
                : 'bg-[#0e0a06] text-neutral-400 border-amber-500/15 hover:text-amber-100'
            }`}
          >
            {item.label}
          </button>
        ))}

        {normalizedQuery && onSendToGiaChat && (
          <button
            type="button"
            onClick={() => onSendToGiaChat(query.trim())}
            className="ml-auto px-2.5 py-1 rounded-full text-[11px] font-mono text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Enviar a GIA</span>
          </button>
        )}
      </div>

      {/* Live Combined Search Results */}
      {normalizedQuery && (
        <div className="rounded-xl border border-amber-500/25 bg-[#070503]/95 p-2.5 space-y-2">
          {hasResults ? (
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">
              {matchingWex.map((c) => (
                <button
                  key={`wex-${c.id}`}
                  type="button"
                  onClick={() => onOpenWexContact?.(c.id)}
                  className="w-full px-3 py-2 rounded-lg bg-emerald-950/35 hover:bg-emerald-950/65 border border-emerald-500/25 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{c.name}</div>
                      {c.phone && (
                        <div className="text-[10px] font-mono text-emerald-300/80 truncate">
                          {c.phone}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300 flex items-center gap-1 shrink-0">
                    <span>wex</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              ))}

              {matchingLdtel.map((entry) => (
                <button
                  key={`ldtel-${entry.id}`}
                  type="button"
                  onClick={() => onOpenLDtelChannel?.(entry.id, query.trim())}
                  className="w-full px-3 py-2 rounded-lg bg-sky-950/35 hover:bg-sky-950/65 border border-sky-500/25 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {getLdtelIcon(entry.type)}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{entry.name}</div>
                      <div className="text-[10px] font-mono text-sky-300/80 truncate">
                        {entry.handle}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-sky-300 flex items-center gap-1 shrink-0">
                    <span>superbots AI</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-1 text-xs text-neutral-400">
              <span>Sin coincidencias locales para «{query.trim()}».</span>
              <button
                type="button"
                onClick={() => onOpenLDtelChannel?.(undefined, query.trim())}
                className="text-sky-300 hover:text-sky-200 font-mono text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <span>Buscar en superbots AI</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
