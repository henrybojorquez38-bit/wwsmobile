import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Users,
  ShieldCheck,
  Check,
  Copy,
  RefreshCw,
  Upload,
  ExternalLink,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { GoogleContactsSyncControl } from './GoogleContactsSyncButton';
import { SyncedGoogleContact } from '../../utils/googleContactsSync';

export interface ImportedDeviceContact {
  name: string;
  tel: string;
}

interface SharedLocationData {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: string;
}

interface PermissionsSyncPanelProps {
  channel: 'whatsapp' | 'telegram';
  targetHandleOrPhone?: string;
  onImportContacts?: (contacts: ImportedDeviceContact[]) => void;
}

interface NavigatorWithContacts extends Navigator {
  contacts?: {
    select: (
      properties: Array<'name' | 'tel' | 'email'>,
      options?: { multiple?: boolean }
    ) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
  };
}

const LOCATION_KEY = 'wesxapp_shared_location';
const VERIFY_SCREENSHOT =
  '/assets/aistudio/Screenshot_2026-12-26-13-27-32-66_6012fa4d4ddec268fc5c7112cbb265e7_ac8a8043.jpg';

const REFERENCE_60_DIGITS = [
  ['00284', '00534', '70634'],
  ['61106', '34998', '00284'],
  ['70634', '75562', '61106'],
  ['00534', '34998', '75562'],
];

function parseVcf(text: string): ImportedDeviceContact[] {
  const cards = text.split(/BEGIN:VCARD/i).slice(1);
  const results: ImportedDeviceContact[] = [];
  for (const card of cards) {
    const fnMatch = card.match(/\nFN[^:]*:([^\r\n]+)/i);
    const telMatch = card.match(/\nTEL[^:]*:([^\r\n]+)/i);
    const name = fnMatch?.[1]?.trim() || '';
    const tel = telMatch?.[1]?.trim() || '';
    if (name || tel) {
      results.push({ name: name || tel, tel });
    }
  }
  return results;
}

export const PermissionsSyncPanel: React.FC<PermissionsSyncPanelProps> = ({
  channel,
  targetHandleOrPhone,
  onImportContacts,
}) => {
  const isWa = channel === 'whatsapp';
  const [locPermission, setLocPermission] = useState<'granted' | 'prompt' | 'denied' | 'unknown'>(
    'unknown'
  );
  const [location, setLocation] = useState<SharedLocationData | null>(() => {
    try {
      const raw = localStorage.getItem(LOCATION_KEY);
      return raw ? (JSON.parse(raw) as SharedLocationData) : null;
    } catch {
      return null;
    }
  });
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');

  const [contactsSupported, setContactsSupported] = useState(false);
  const [importedContacts, setImportedContacts] = useState<ImportedDeviceContact[]>([]);
  const [contactsMessage, setContactsMessage] = useState('');
  const [contactsError, setContactsError] = useState('');

  const [showEncryptionRef, setShowEncryptionRef] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const vcfInputRef = useRef<HTMLInputElement>(null);

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    const nav = navigator as NavigatorWithContacts;
    setContactsSupported(
      Boolean(nav.contacts && typeof nav.contacts.select === 'function' && !isInIframe)
    );

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((status) => {
          setLocPermission(status.state);
          status.onchange = () => setLocPermission(status.state);
        })
        .catch(() => setLocPermission('unknown'));
    }
  }, [isInIframe]);

  const handleRequestLocation = () => {
    setLocError('');
    if (!navigator.geolocation) {
      setLocError('Tu navegador no soporta acceso a ubicación.');
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next: SharedLocationData = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setLocation(next);
        setLocPermission('granted');
        try {
          localStorage.setItem(LOCATION_KEY, JSON.stringify(next));
          localStorage.setItem('wesxapp_vault_location', JSON.stringify(next));
        } catch {}
        setLocLoading(false);
      },
      (err) => {
        setLocLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocPermission('denied');
          setLocError('Permiso de ubicación denegado. Actívalo en los ajustes de tu navegador.');
        } else {
          setLocError('No se pudo obtener la ubicación actual del dispositivo.');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handlePickDeviceContacts = async () => {
    setContactsError('');
    setContactsMessage('');
    const nav = navigator as NavigatorWithContacts;
    if (!nav.contacts?.select || isInIframe) {
      setContactsMessage(
        'Usa "Sign in with Google · Sincronizar dispositivo" arriba para sincronizar tus contactos directamente aquí.'
      );
      return;
    }
    try {
      const picked = await nav.contacts.select(['name', 'tel'], { multiple: true });
      const normalized: ImportedDeviceContact[] = picked
        .map((c) => ({
          name: c.name?.[0] || c.tel?.[0] || 'Contacto',
          tel: c.tel?.[0] || '',
        }))
        .filter((c) => c.name || c.tel);

      if (normalized.length === 0) {
        setContactsMessage('No se seleccionaron contactos.');
        return;
      }
      setImportedContacts(normalized);
      onImportContacts?.(normalized);
      setContactsMessage(
        `${normalized.length} contacto${normalized.length === 1 ? '' : 's'} sincronizado${
          normalized.length === 1 ? '' : 's'
        } para ${isWa ? 'WhatsApp (wex)' : 'Telegram (LDtel)'}.`
      );
    } catch {
      setContactsMessage('Selección cancelada o puedes usar la sincronización con Google arriba.');
    }
  };

  const handleGoogleSynced = (synced: SyncedGoogleContact[]) => {
    setContactsError('');
    const mapped: ImportedDeviceContact[] = synced.map((c) => ({
      name: c.name,
      tel: c.phone,
    }));
    setImportedContacts(mapped);
    if (mapped.length > 0) {
      onImportContacts?.(mapped);
      setContactsMessage(
        `${mapped.length} contacto${mapped.length === 1 ? '' : 's'} sincronizados con el dispositivo.`
      );
    } else {
      setContactsMessage('Tu cuenta conectada aún no tiene contactos guardados.');
    }
  };

  const handleImportVcf = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setContactsError('');
    setContactsMessage('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const parsed = parseVcf(reader.result);
      if (parsed.length === 0) {
        setContactsError('El archivo no contiene contactos vCard válidos.');
        return;
      }
      setImportedContacts(parsed);
      onImportContacts?.(parsed);
      setContactsMessage(
        `${parsed.length} contacto${parsed.length === 1 ? '' : 's'} cargado${
          parsed.length === 1 ? '' : 's'} desde archivo .vcf.`
        );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1700);
  };

  const coordsText = location
    ? `Ubicación ${isWa ? 'WhatsApp (wex)' : 'Telegram (LDtel)'}: ${location.lat}, ${location.lng} (±${location.accuracy}m)`
    : '';

  const cleanTarget = (targetHandleOrPhone || '').replace(/[^0-9]/g, '');
  const shareUrl = location
    ? isWa
      ? `https://wa.me/${cleanTarget || ''}?text=${encodeURIComponent(coordsText)}`
      : `https://t.me/share/url?url=${encodeURIComponent(`https://maps.google.com/?q=${location.lat},${location.lng}`)}&text=${encodeURIComponent(coordsText)}`
    : '';

  const cardClass = isWa
    ? 'bg-neutral-900/65 border-emerald-500/25'
    : 'bg-black/35 backdrop-blur-md border-white/30';
  const accentBtnClass = isWa
    ? 'bg-[#00ff66] hover:bg-emerald-400 text-black'
    : 'bg-white hover:bg-slate-100 text-slate-950';
  const subtleBtnClass = isWa
    ? 'bg-black/60 hover:bg-black border-emerald-500/35 text-emerald-200'
    : 'bg-black/45 hover:bg-black/65 border-white/35 text-white';

  return (
    <div className={`space-y-4 p-4 sm:p-5 rounded-3xl border ${cardClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3
            className={`text-xs sm:text-sm font-extrabold font-mono uppercase tracking-wider flex items-center gap-2 ${
              isWa ? 'text-emerald-300' : 'text-white'
            }`}
          >
            <ShieldCheck className={`w-4 h-4 ${isWa ? 'text-[#00ff66]' : 'text-cyan-200'}`} />
            <span>
              Permisos de {isWa ? 'WhatsApp (wex)' : 'Telegram (LDtel)'}: Contactos y Ubicación
            </span>
          </h3>
          <p className="text-[11px] text-neutral-300/85 mt-0.5">
            Concede acceso a tus contactos y ubicación directamente desde tu dispositivo.
          </p>
        </div>
      </div>

      {/* Contacts & Location Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Location Access */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/15 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
              <MapPin className={`w-4 h-4 ${isWa ? 'text-[#00ff66]' : 'text-cyan-200'}`} />
              <span>Acceso a Ubicación</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                locPermission === 'granted'
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : locPermission === 'denied'
                  ? 'bg-rose-950/70 border-rose-400/50 text-rose-200'
                  : 'bg-white/10 border-white/25 text-white/80'
              }`}
            >
              {locPermission === 'granted'
                ? 'Concedido'
                : locPermission === 'denied'
                ? 'Denegado'
                : 'Pendiente'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleRequestLocation}
            disabled={locLoading}
            className={`w-full py-2 px-3 rounded-xl font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${accentBtnClass}`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${locLoading ? 'animate-spin' : ''}`} />
            <span>{locLoading ? 'Obteniendo ubicación...' : 'Permitir y obtener ubicación'}</span>
          </button>

          {locError && (
            <div className="text-[11px] text-amber-200 flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{locError}</span>
            </div>
          )}

          {location && (
            <div className="p-2.5 rounded-xl bg-black/50 border border-white/15 space-y-2 text-[11px] font-mono">
              <div className="text-white">
                {location.lat}, {location.lng}{' '}
                <span className="text-white/60">(±{location.accuracy}m · {location.timestamp})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy('loc', coordsText)}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] flex items-center gap-1 cursor-pointer ${subtleBtnClass}`}
                >
                  {copiedId === 'loc' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === 'loc' ? 'Copiado' : 'Copiar coords'}</span>
                </button>
                {shareUrl && (
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`px-2.5 py-1 rounded-lg border text-[10px] flex items-center gap-1 ${subtleBtnClass}`}
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Enviar a {isWa ? 'WhatsApp' : 'Telegram'}</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Contacts Access */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/15 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
              <Users className={`w-4 h-4 ${isWa ? 'text-[#00ff66]' : 'text-cyan-200'}`} />
              <span>Sincronizar Contactos</span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border bg-emerald-500/15 border-emerald-400/40 text-emerald-200">
              Google / Dispositivo
            </span>
          </div>

          <GoogleContactsSyncControl
            compact
            syncedCount={importedContacts.length}
            onContactsSynced={(list) => handleGoogleSynced(list)}
          />

          <div className="flex flex-wrap gap-2">
            {contactsSupported ? (
              <button
                type="button"
                onClick={handlePickDeviceContacts}
                className={`flex-1 min-w-[140px] py-2 px-3 rounded-xl font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${accentBtnClass}`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Agenda directa</span>
              </button>
            ) : (
              isInIframe &&
              typeof window !== 'undefined' && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex-1 min-w-[140px] py-2 px-3 rounded-xl border font-mono text-[11px] flex items-center justify-center gap-1.5 ${subtleBtnClass}`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir fuera del marco</span>
                </a>
              )
            )}

            <button
              type="button"
              onClick={() => vcfInputRef.current?.click()}
              className={`py-2 px-3 rounded-xl border font-mono text-xs flex items-center justify-center gap-1.5 cursor-pointer ${subtleBtnClass}`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>.vcf</span>
            </button>
            <input
              ref={vcfInputRef}
              type="file"
              accept=".vcf,text/vcard"
              onChange={handleImportVcf}
              className="hidden"
            />
          </div>

          {contactsError && (
            <div className="text-[11px] text-amber-200 flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{contactsError}</span>
            </div>
          )}

          {contactsMessage && (
            <div className="text-[11px] font-mono text-emerald-200 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{contactsMessage}</span>
            </div>
          )}

          {importedContacts.length > 0 && (
            <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
              {importedContacts.slice(0, 6).map((c, idx) => (
                <div
                  key={`${c.name}-${idx}`}
                  className="text-[11px] font-mono text-white/85 flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-black/40"
                >
                  <span className="truncate">{c.name}</span>
                  {c.tel && <span className="text-white/55 shrink-0">{c.tel}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Encryption verification reference from user's Scaner (Tú) screenshot */}
      <div className="rounded-2xl bg-black/40 border border-white/20 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowEncryptionRef((prev) => !prev)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className={`w-4 h-4 shrink-0 ${isWa ? 'text-[#00ff66]' : 'text-cyan-200'}`} />
            <div className="min-w-0">
              <div className="text-xs font-mono font-bold text-white truncate">
                Verifica el cifrado · Scaner (Tú) · 60 dígitos
              </div>
              <div className="text-[10px] text-white/60 truncate">
                Referencia visual local de tu dispositivo para comparar con tus chats
              </div>
            </div>
          </div>
          {showEncryptionRef ? (
            <ChevronUp className="w-4 h-4 text-white/70 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-white/70 shrink-0" />
          )}
        </button>

        {showEncryptionRef && (
          <div className="p-3.5 pt-2 border-t border-white/15 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-center">
            <div className="space-y-2">
              <div className="text-[11px] text-white/75">
                Código de 60 dígitos guardado como referencia visual local de{' '}
                <strong className="text-white">Scaner (Tú)</strong>:
              </div>
              <div className="grid grid-cols-3 gap-1.5 font-mono text-xs sm:text-sm font-bold text-white bg-black/60 p-3 rounded-xl border border-white/15 text-center tracking-wider">
                {REFERENCE_60_DIGITS.flat().map((group, idx) => (
                  <span key={`${group}-${idx}`}>{group}</span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleCopy('code60', REFERENCE_60_DIGITS.flat().join(' '))}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono inline-flex items-center gap-1.5 cursor-pointer ${subtleBtnClass}`}
              >
                {copiedId === 'code60' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === 'code60' ? 'Código copiado' : 'Copiar código de 60 dígitos'}</span>
              </button>
            </div>

            <img
              src={VERIFY_SCREENSHOT}
              alt="Referencia de verificación de cifrado Scaner"
              className="w-28 rounded-xl border border-white/25 object-cover mx-auto"
            />
          </div>
        )}
      </div>
    </div>
  );
};
