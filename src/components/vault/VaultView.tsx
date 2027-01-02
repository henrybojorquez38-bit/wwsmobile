import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Unlock,
  ShieldCheck,
  MapPin,
  Bluetooth,
  Wifi,
  Send,
  Copy,
  Check,
  ExternalLink,
  Upload,
  Search,
  Terminal,
  Play,
  RefreshCw,
  AlertTriangle,
  MessageSquare,
  Radio,
  KeyRound,
  Phone,
  FileCode2,
} from 'lucide-react';
import { MsndigitalAccount } from '../../types';
import { ChromiumCodeSearch } from '../chromium/ChromiumCodeSearch';
import { IntentStudio } from '../intent/IntentStudio';
import { useTvCast } from '../shared/useTvCast';
import { TvCastButton } from '../shared/TvCastControls';
import { VaultTvCastPanel } from '../shared/VaultTvCastPanel';

// SHA-256 digests so the owner PIN never appears in plain text in source or UI
const OWNER_PIN_HASH = '24eddb53fd7140aeb26783bb7907642cd1b81e0b4080776ba2b70fc865b332ad';
const OWNER_PHONE_HASH = 'b96231eb3e06bb5fc70d01c5f6ca0e8853360546a607a2abb515201e86afae58';
const OWNER_PHONE_CLEAN = '526647576913';

const CHATLD_COMPONENT = {
  nombre: 'Entrada ChaTLD',
  tipo: 'entrada Telegram de SXcaner en Mobile Store',
  datos: 'ACTIVO',
};

const CHATLD_PYTHON_SCRIPT = `# Entrada ChaTLD - Mobile Store - componente extraído de Google AI Studio
componente = {
    "nombre": "Entrada ChaTLD",
    "tipo": "entrada Telegram de SXcaner en Mobile Store",
    "datos": "ACTIVO"
}

if __name__ == "__main__":
    for k, v in componente.items():
        print(k, "=", v)`;

interface VaultLocation {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: string;
}

interface NetworkSnapshot {
  online: boolean;
  type: string;
  effectiveType: string;
  downlink?: number;
  rtt?: number;
}

interface BluetoothDeviceHandle {
  id: string;
  name?: string;
  gatt?: {
    connected: boolean;
    connect: () => Promise<unknown>;
    disconnect: () => void;
  };
}

interface NavigatorWithDeviceApis extends Navigator {
  bluetooth?: {
    requestDevice: (options: {
      acceptAllDevices?: boolean;
      optionalServices?: string[];
    }) => Promise<BluetoothDeviceHandle>;
  };
  connection?: {
    type?: string;
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
    addEventListener?: (event: string, listener: () => void) => void;
    removeEventListener?: (event: string, listener: () => void) => void;
  };
}

interface VaultViewProps {
  account: MsndigitalAccount;
  wexPhone?: string;
  onAskSeta: (prompt: string) => void;
  onOpenLDtel: () => void;
  onOpenWhatsApp: () => void;
  initialSubTab?: 'sync' | 'chromium' | 'intent';
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

function getNetworkSnapshot(): NetworkSnapshot {
  const nav = navigator as NavigatorWithDeviceApis;
  const conn = nav.connection;
  return {
    online: navigator.onLine,
    type: conn?.type || (navigator.onLine ? 'wifi / red local' : 'sin conexión'),
    effectiveType: conn?.effectiveType || (navigator.onLine ? 'activa' : 'offline'),
    downlink: conn?.downlink,
    rtt: conn?.rtt,
  };
}

function getTelegramStoredPhone(): string {
  try {
    const raw = localStorage.getItem('wesxapp_ldtel_telegram_profile');
    if (!raw) return '';
    const parsed = JSON.parse(raw) as { phone?: string };
    return parsed.phone || '';
  } catch {
    return '';
  }
}

export const VaultView: React.FC<VaultViewProps> = ({
  account,
  wexPhone,
  onAskSeta,
  onOpenLDtel,
  onOpenWhatsApp,
  initialSubTab = 'sync',
}) => {
  // Vault 1 (principal) lock state
  const [vault1Unlocked, setVault1Unlocked] = useState(false);
  const [vault1PhoneInput, setVault1PhoneInput] = useState(() => {
    const candidates = [wexPhone, account.phoneNumber, getTelegramStoredPhone()].filter(Boolean) as string[];
    const matching = candidates.find((p) => normalizePhoneDigits(p) === OWNER_PHONE_CLEAN);
    return matching || candidates[0] || '';
  });
  const [vault1PinInput, setVault1PinInput] = useState('');
  const [vault1Error, setVault1Error] = useState('');
  const [isVerifying1, setIsVerifying1] = useState(false);

  // Active vault selector & Vault 2 (Entrada ChaTLD) independent lock state
  const [activeVault, setActiveVault] = useState<'vault1' | 'vault2'>('vault1');
  const [vault1SubTab, setVault1SubTab] = useState<'sync' | 'chromium' | 'intent'>(initialSubTab);

  const [vault2Unlocked, setVault2Unlocked] = useState(false);
  const [vault2PhoneInput, setVault2PhoneInput] = useState(() => {
    const candidates = [wexPhone, account.phoneNumber, getTelegramStoredPhone()].filter(Boolean) as string[];
    const matching = candidates.find((p) => normalizePhoneDigits(p) === OWNER_PHONE_CLEAN);
    return matching || candidates[0] || '';
  });
  const [vault2PinInput, setVault2PinInput] = useState('');
  const [vault2Error, setVault2Error] = useState('');
  const [isVerifying2, setIsVerifying2] = useState(false);

  // Geolocation verification
  const [location, setLocation] = useState<VaultLocation | null>(() => {
    try {
      const raw = localStorage.getItem('wesxapp_vault_location');
      return raw ? (JSON.parse(raw) as VaultLocation) : null;
    } catch {
      return null;
    }
  });
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [syncMessage, setSyncMessage] = useState('');
  const [copiedCoords, setCopiedCoords] = useState(false);

  // Bluetooth real Web Bluetooth state
  const [btDeviceName, setBtDeviceName] = useState<string>(() => {
    try {
      return localStorage.getItem('wesxapp_vault_bt_name') || 'Wesxapp-LDtel';
    } catch {
      return 'Wesxapp-LDtel';
    }
  });
  const [btDevice, setBtDevice] = useState<BluetoothDeviceHandle | null>(null);
  const [btStatus, setBtStatus] = useState<string>('Listo para vincular dispositivo');
  const [btError, setBtError] = useState<string>('');
  const [btConnecting, setBtConnecting] = useState(false);
  const [btFileName, setBtFileName] = useState<string>('');
  const [btTransferNote, setBtTransferNote] = useState<string>('');
  const btFileInputRef = useRef<HTMLInputElement>(null);
  const selectedFileRef = useRef<File | null>(null);

  // Wi-Fi / Network info state
  const [wifiLabel, setWifiLabel] = useState<string>(() => {
    try {
      return localStorage.getItem('wesxapp_vault_wifi_label') || '';
    } catch {
      return '';
    }
  });
  const [netInfo, setNetInfo] = useState<NetworkSnapshot>(() => getNetworkSnapshot());
  const wifiInputRef = useRef<HTMLInputElement>(null);

  // Televisión (real Remote Playback Cast) state
  const tvVideoRef = useRef<HTMLVideoElement | null>(null);
  const tvSectionRef = useRef<HTMLDivElement>(null);
  const [tvVideoUrl, setTvVideoUrl] = useState<string>('');
  const tvCast = useTvCast(tvVideoRef, tvVideoUrl);

  // ChaTLD component preview state
  const [copiedScript, setCopiedScript] = useState(false);
  const [scriptOutput, setScriptOutput] = useState<string[]>([]);

  useEffect(() => {
    setVault1SubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    try {
      localStorage.setItem('wesxapp_vault_bt_name', btDeviceName);
    } catch {}
  }, [btDeviceName]);

  useEffect(() => {
    try {
      localStorage.setItem('wesxapp_vault_wifi_label', wifiLabel);
    } catch {}
  }, [wifiLabel]);

  useEffect(() => {
    const updateNet = () => setNetInfo(getNetworkSnapshot());
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);
    const nav = navigator as NavigatorWithDeviceApis;
    nav.connection?.addEventListener?.('change', updateNet);
    return () => {
      window.removeEventListener('online', updateNet);
      window.removeEventListener('offline', updateNet);
      nav.connection?.removeEventListener?.('change', updateNet);
    };
  }, []);

  const verifyCredentials = async (phone: string, pin: string) => {
    const digits = normalizePhoneDigits(phone);
    const cleanPin = pin.replace(/[^0-9]/g, '');
    if (cleanPin.length !== 6) {
      return { ok: false, reason: 'Ingresa tu contraseña de 6 dígitos.' };
    }
    const [phoneHash, pinHash] = await Promise.all([
      sha256Hex(digits),
      sha256Hex(cleanPin),
    ]);
    if (phoneHash !== OWNER_PHONE_HASH) {
      return {
        ok: false,
        reason: 'Este número no coincide con el propietario autorizado de wesxapp-LDtele.',
      };
    }
    if (pinHash !== OWNER_PIN_HASH) {
      return {
        ok: false,
        reason: 'Contraseña de 6 dígitos incorrecta. Acceso exclusivo del propietario.',
      };
    }
    return { ok: true, reason: '' };
  };

  const handleUnlockVault1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setVault1Error('');
    setIsVerifying1(true);
    try {
      const res = await verifyCredentials(vault1PhoneInput, vault1PinInput);
      if (!res.ok) {
        setVault1Error(res.reason);
      } else {
        setVault1Unlocked(true);
        setVault1PinInput('');
        setVault2PhoneInput(vault1PhoneInput);
      }
    } catch {
      setVault1Error('No se pudo verificar la contraseña en este navegador.');
    } finally {
      setIsVerifying1(false);
    }
  };

  const handleUnlockVault2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setVault2Error('');
    setIsVerifying2(true);
    try {
      const res = await verifyCredentials(vault2PhoneInput, vault2PinInput);
      if (!res.ok) {
        setVault2Error(res.reason);
      } else {
        setVault2Unlocked(true);
        setVault2PinInput('');
      }
    } catch {
      setVault2Error('No se pudo verificar la contraseña en este navegador.');
    } finally {
      setIsVerifying2(false);
    }
  };

  const handleLockAll = () => {
    setVault1Unlocked(false);
    setVault2Unlocked(false);
    setVault1PinInput('');
    setVault2PinInput('');
    setActiveVault('vault1');
  };

  const handleVerifyLocation = () => {
    setLocError('');
    if (!navigator.geolocation) {
      setLocError('Tu navegador no soporta verificación de ubicación.');
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next: VaultLocation = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        };
        setLocation(next);
        try {
          localStorage.setItem('wesxapp_vault_location', JSON.stringify(next));
        } catch {}
        setLocLoading(false);
      },
      (err) => {
        setLocLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocError('Permiso de ubicación denegado. Actívalo en tu navegador para obtener coordenadas.');
        } else {
          setLocError('No se pudo obtener la ubicación del dispositivo.');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const buildExternalPayload = () => {
    const parts: string[] = [];
    if (syncMessage.trim()) parts.push(syncMessage.trim());
    if (location) {
      parts.push(
        `Coords wesxapp-LDtele: ${location.lat}, ${location.lng} (±${location.accuracy}m)`
      );
    }
    if (wifiLabel.trim()) parts.push(`Red Wi-Fi: ${wifiLabel.trim()}`);
    if (btDeviceName.trim()) parts.push(`Bluetooth: ${btDeviceName.trim()}`);
    return parts.join('\n') || 'Sincronización activa wesxapp-LDtele';
  };

  const handleCopyCoords = () => {
    navigator.clipboard?.writeText(buildExternalPayload());
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 1800);
  };

  const handleConnectBluetooth = async () => {
    setBtError('');
    setBtTransferNote('');
    const nav = navigator as NavigatorWithDeviceApis;
    if (!nav.bluetooth) {
      setBtError(
        'Web Bluetooth no está disponible en este navegador. Usa Chrome o Edge en Android/Escritorio sobre HTTPS para vincular dispositivos reales.'
      );
      return;
    }
    setBtConnecting(true);
    try {
      const device = await nav.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service', 'device_information'],
      });
      setBtDevice(device);
      if (device.name) {
        setBtDeviceName(device.name);
      }
      if (device.gatt) {
        try {
          await device.gatt.connect();
          setBtStatus(`Conectado vía GATT: ${device.name || device.id}`);
        } catch {
          setBtStatus(`Vinculado: ${device.name || device.id} (sin servicio GATT activo)`);
        }
      } else {
        setBtStatus(`Dispositivo seleccionado: ${device.name || device.id}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg && !msg.toLowerCase().includes('cancel')) {
        setBtError(`No se pudo completar la conexión Bluetooth: ${msg}`);
      } else {
        setBtStatus('Selección Bluetooth cancelada');
      }
    } finally {
      setBtConnecting(false);
    }
  };

  const handleDisconnectBluetooth = () => {
    try {
      btDevice?.gatt?.disconnect();
    } catch {}
    setBtDevice(null);
    setBtStatus('Dispositivo desconectado');
  };

  const handlePickBtFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    selectedFileRef.current = file;
    setBtFileName(`${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
    setBtTransferNote('');
  };

  const handleSendFileViaShare = async () => {
    const file = selectedFileRef.current;
    if (!file) {
      setBtTransferNote('Selecciona un archivo primero para enviarlo.');
      return;
    }
    const navWithShare = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    if (navigator.share && (!navWithShare.canShare || navWithShare.canShare({ files: [file] }))) {
      try {
        await navigator.share({
          files: [file],
          title: `Envío Bluetooth (${btDeviceName || 'Dispositivo'})`,
          text: `Archivo compartido desde Bóveda wesxapp-LDtele`,
        });
        setBtTransferNote(`Hoja de envío del dispositivo abierta para "${file.name}".`);
        return;
      } catch {
        setBtTransferNote('Envío cancelado por el usuario.');
        return;
      }
    }
    setBtTransferNote(
      `Tu navegador no permite transferencia directa de archivos por Bluetooth web. Archivo "${file.name}" listo; usa un navegador móvil con compartir Bluetooth/Quick Share o descarga/comparte manualmente.`
    );
  };

  const handleCopyPython = () => {
    navigator.clipboard?.writeText(CHATLD_PYTHON_SCRIPT);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 1800);
  };

  const handleRunComponentPreview = () => {
    setScriptOutput(Object.entries(CHATLD_COMPONENT).map(([k, v]) => `${k} = ${v}`));
  };

  const waUrl = `https://wa.me/${OWNER_PHONE_CLEAN}?text=${encodeURIComponent(buildExternalPayload())}`;
  const tgUrl = `https://t.me/+${OWNER_PHONE_CLEAN}`;

  // ------------------------------------------------------------------
  // LOCKED GATE FOR BÓVEDA 1
  // ------------------------------------------------------------------
  if (!vault1Unlocked) {
    return (
      <div className="w-full max-w-md mx-auto py-8 px-4">
        <div className="rounded-3xl border border-emerald-500/45 bg-neutral-950/92 backdrop-blur-2xl shadow-[0_0_40px_rgba(0,255,102,0.18)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-emerald-950/80 border-2 border-[#00ff66]/70 flex items-center justify-center shadow-[0_0_24px_rgba(0,255,102,0.35)]">
              <Lock className="w-8 h-8 text-[#00ff66]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold font-mono text-white tracking-wide">
                Bóveda
              </h1>
              <p className="text-xs text-neutral-400 mt-1">
                Acceso exclusivo del propietario de{' '}
                <span className="text-emerald-300 font-mono">wesxapp-LDtele</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlockVault1} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span>Número del propietario (WhatsApp / Telegram)</span>
              </span>
              <input
                type="tel"
                value={vault1PhoneInput}
                onChange={(e) => setVault1PhoneInput(e.target.value)}
                placeholder="+52 ..."
                autoComplete="tel"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-emerald-500/35 text-sm font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-[#00ff66]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Contraseña de 6 dígitos</span>
              </span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={vault1PinInput}
                onChange={(e) => setVault1PinInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                placeholder="••••••"
                autoComplete="off"
                className="w-full px-3.5 py-3 rounded-xl bg-black/70 border border-emerald-500/40 text-center text-lg font-mono tracking-[0.55em] text-[#00ff66] placeholder-neutral-600 focus:outline-none focus:border-[#00ff66]"
              />
            </label>

            {vault1Error && (
              <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/45 text-xs text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{vault1Error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isVerifying1 || vault1PinInput.length !== 6}
              className="w-full py-3 rounded-xl bg-[#00ff66] hover:bg-emerald-400 disabled:opacity-45 text-black font-extrabold font-mono text-sm flex items-center justify-center gap-2 cursor-pointer transition-all shadow-[0_0_20px_rgba(0,255,102,0.35)]"
            >
              <Unlock className="w-4 h-4" />
              <span>{isVerifying1 ? 'Verificando...' : 'Desbloquear Bóveda'}</span>
            </button>
          </form>

          <p className="text-[11px] font-mono text-neutral-500 text-center leading-relaxed">
            Bloqueo local por cuenta y PIN de 6 dígitos. Solo el propietario vinculado en WhatsApp y Telegram puede entrar.
          </p>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // UNLOCKED BÓVEDA WORKSPACE
  // ------------------------------------------------------------------
  return (
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {/* Header Bar */}
      <div className="rounded-2xl border border-emerald-500/35 bg-neutral-950/90 backdrop-blur-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-[#00ff66]/60 flex items-center justify-center text-[#00ff66]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base font-extrabold font-mono text-white">Bóveda</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#00ff66]/15 text-[#00ff66] border border-[#00ff66]/45">
                +{OWNER_PHONE_CLEAN} · Propietario verificado
              </span>
            </div>
            <p className="text-[11px] font-mono text-neutral-400">
              wesxapp ↔ WhatsApp · LDtel ↔ Telegram · Sin bloqueo por vencimiento de pago
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLockAll}
          className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Bloquear bóveda</span>
        </button>
      </div>

      {/* Vault Selector: Bóveda 1 vs Segunda Bóveda (Entrada ChaTLD) */}
      <div className="flex flex-wrap items-center gap-2 bg-neutral-950/85 border border-emerald-500/30 p-1.5 rounded-2xl w-fit text-xs font-mono">
        <button
          type="button"
          onClick={() => setActiveVault('vault1')}
          className={`px-3.5 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
            activeVault === 'vault1'
              ? 'bg-[#00ff66] text-black font-bold shadow-[0_0_12px_rgba(0,255,102,0.3)]'
              : 'text-neutral-300 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Bóveda Principal</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveVault('vault2')}
          className={`px-3.5 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
            activeVault === 'vault2'
              ? 'bg-sky-400 text-black font-bold shadow-[0_0_12px_rgba(56,189,248,0.4)]'
              : 'text-sky-200 hover:text-white'
          }`}
        >
          {vault2Unlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          <span>Segunda Bóveda · Entrada ChaTLD</span>
        </button>
      </div>

      {/* ==================== BÓVEDA 1 ==================== */}
      {activeVault === 'vault1' && (
        <div className="space-y-4">
          {/* Sub-tabs inside Bóveda 1 */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <button
              type="button"
              onClick={() => setVault1SubTab('sync')}
              className={`px-3 py-1.5 rounded-xl border cursor-pointer flex items-center gap-1.5 ${
                vault1SubTab === 'sync'
                  ? 'bg-emerald-500/20 border-[#00ff66] text-[#00ff66] font-bold'
                  : 'bg-neutral-950/75 border-neutral-800 text-neutral-300 hover:border-emerald-500/40'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Sincronización &amp; Dispositivo</span>
            </button>
            <button
              type="button"
              onClick={() => setVault1SubTab('chromium')}
              className={`px-3 py-1.5 rounded-xl border cursor-pointer flex items-center gap-1.5 ${
                vault1SubTab === 'chromium'
                  ? 'bg-emerald-500/20 border-[#00ff66] text-[#00ff66] font-bold'
                  : 'bg-neutral-950/75 border-neutral-800 text-neutral-300 hover:border-emerald-500/40'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Buscador SXcaner</span>
            </button>
            <button
              type="button"
              onClick={() => setVault1SubTab('intent')}
              className={`px-3 py-1.5 rounded-xl border cursor-pointer flex items-center gap-1.5 ${
                vault1SubTab === 'intent'
                  ? 'bg-emerald-500/20 border-[#00ff66] text-[#00ff66] font-bold'
                  : 'bg-neutral-950/75 border-neutral-800 text-neutral-300 hover:border-emerald-500/40'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Dispatcher &amp; Intents</span>
            </button>
          </div>

          {vault1SubTab === 'sync' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* GPS Verification & WhatsApp/Telegram Sync */}
              <div className="rounded-2xl border border-emerald-500/35 bg-neutral-950/88 p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold font-mono text-white flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#00ff66]" />
                      <span>Ubicación &amp; Puente WhatsApp / Telegram</span>
                    </h2>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Verifica tus coordenadas para sincronizar mensajes externos con +{OWNER_PHONE_CLEAN}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyLocation}
                    disabled={locLoading}
                    className="px-3 py-1.5 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${locLoading ? 'animate-spin' : ''}`} />
                    <span>{locLoading ? 'Verificando...' : 'Verificar GPS'}</span>
                  </button>
                </div>

                {locError && (
                  <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-500/40 text-xs text-amber-200">
                    {locError}
                  </div>
                )}

                {location ? (
                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-[#00ff66]/35 space-y-1.5 font-mono text-xs">
                    <div className="text-[#00ff66] font-bold">
                      Coordenadas verificadas ({location.timestamp})
                    </div>
                    <div className="text-neutral-200">
                      Lat: <span className="text-white">{location.lat}</span> · Lng:{' '}
                      <span className="text-white">{location.lng}</span> (±{location.accuracy} m)
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-black/50 border border-neutral-800 text-xs text-neutral-400 font-mono">
                    Presiona &ldquo;Verificar GPS&rdquo; para obtener coordenadas reales del dispositivo.
                  </div>
                )}

                <textarea
                  rows={2}
                  value={syncMessage}
                  onChange={(e) => setSyncMessage(e.target.value)}
                  placeholder="Escribe un mensaje externo para enviar con tus coordenadas..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-emerald-500/30 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#00ff66]"
                />

                <div className="flex flex-wrap gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <a
                    href={tgUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-mono text-xs font-bold flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Telegram</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyCoords}
                    className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/35 text-emerald-200 font-mono text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedCoords ? <Check className="w-3.5 h-3.5 text-[#00ff66]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCoords ? 'Copiado' : 'Copiar'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenLDtel}
                    className="px-3 py-2 rounded-xl bg-sky-950/70 hover:bg-sky-900 border border-sky-400/50 text-sky-200 font-mono text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Ir a LDtel</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenWhatsApp}
                    className="px-3 py-2 rounded-xl bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-400/50 text-emerald-200 font-mono text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Ir a wex</span>
                  </button>
                </div>
              </div>

              {/* Bluetooth & File Transfer */}
              <div className="rounded-2xl border border-sky-500/35 bg-neutral-950/88 p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-extrabold font-mono text-white flex items-center gap-2">
                    <Bluetooth className="w-4 h-4 text-sky-400" />
                    <span>Bluetooth del Dispositivo &amp; Envío de Archivos</span>
                  </h2>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Conecta con el nombre de Bluetooth de tu dispositivo para compartir archivos.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 items-end">
                  <label className="flex-1 min-w-[180px] space-y-1">
                    <span className="text-[11px] font-mono text-sky-300">
                      Nombre del Bluetooth
                    </span>
                    <input
                      type="text"
                      value={btDeviceName}
                      onChange={(e) => setBtDeviceName(e.target.value)}
                      placeholder="Nombre de tu Bluetooth"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-sky-500/35 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                    />
                  </label>

                  {btDevice ? (
                    <button
                      type="button"
                      onClick={handleDisconnectBluetooth}
                      className="px-3.5 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/45 text-rose-200 text-xs font-mono font-bold cursor-pointer"
                    >
                      Desconectar
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleConnectBluetooth}
                      disabled={btConnecting}
                      className="px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-black text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Bluetooth className="w-3.5 h-3.5" />
                      <span>{btConnecting ? 'Buscando...' : 'Conectar'}</span>
                    </button>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-black/50 border border-sky-500/25 text-xs font-mono text-sky-200">
                  {btStatus}
                </div>

                {btError && (
                  <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-500/40 text-xs text-amber-200">
                    {btError}
                  </div>
                )}

                {/* Send file section */}
                <div className="pt-2 border-t border-neutral-800 space-y-2.5">
                  <div className="text-[11px] font-mono text-neutral-300">
                    Enviar archivo a otro dispositivo
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={btFileInputRef}
                      type="file"
                      onChange={handlePickBtFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => btFileInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-sky-500/35 text-xs font-mono text-sky-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Elegir archivo</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendFileViaShare}
                      disabled={!btFileName}
                      className="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-black text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Enviar por Bluetooth</span>
                    </button>
                  </div>
                  {btFileName && (
                    <div className="text-[11px] font-mono text-neutral-300 truncate">
                      Archivo: {btFileName}
                    </div>
                  )}
                  {btTransferNote && (
                    <div className="text-[11px] text-amber-200 bg-amber-950/40 border border-amber-500/30 rounded-lg p-2">
                      {btTransferNote}
                    </div>
                  )}
                </div>
              </div>

              {/* Barra unificada de botones: Wi-Fi, Bluetooth y Televisión */}
              <div className="lg:col-span-2 rounded-2xl border border-emerald-500/35 bg-neutral-950/90 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-mono text-neutral-300">
                  <span className="text-white font-bold">Conexiones del dispositivo</span>
                  <span className="block text-[11px] text-neutral-400">
                    Wi-Fi · Bluetooth · Televisión (Cast real en red local)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNetInfo(getNetworkSnapshot());
                      wifiInputRef.current?.focus();
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                      netInfo.online
                        ? 'bg-[#00ff66] hover:bg-emerald-400 text-black border-emerald-200 shadow-[0_0_12px_rgba(0,255,102,0.28)]'
                        : 'bg-rose-950/70 hover:bg-rose-900 text-rose-200 border-rose-500/50'
                    }`}
                  >
                    <Wifi className="w-4 h-4 shrink-0" />
                    <span>Wi-Fi</span>
                  </button>

                  <button
                    type="button"
                    onClick={btDevice ? handleDisconnectBluetooth : handleConnectBluetooth}
                    disabled={btConnecting}
                    className="px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-black border border-sky-200 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-[0_0_12px_rgba(56,189,248,0.28)]"
                  >
                    <Bluetooth className="w-4 h-4 shrink-0" />
                    <span>{btConnecting ? 'Buscando...' : btDevice ? 'Bluetooth activo' : 'Bluetooth'}</span>
                  </button>

                  <TvCastButton
                    cast={tvCast}
                    label="Televisión"
                    onClickExtra={() => {
                      tvSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }}
                  />
                </div>
              </div>

              {/* Wi-Fi Network & No Payment Lock */}
              <div className="rounded-2xl border border-emerald-500/35 bg-neutral-950/88 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold font-mono text-white flex items-center gap-2">
                    <Wifi className={`w-4 h-4 ${netInfo.online ? 'text-[#00ff66]' : 'text-rose-400'}`} />
                    <span>Red Wi-Fi Compartida &amp; Continuidad sin bloqueo de pago</span>
                  </h2>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono border ${
                      netInfo.online
                        ? 'bg-[#00ff66]/15 border-[#00ff66]/45 text-[#00ff66]'
                        : 'bg-rose-950/60 border-rose-500/45 text-rose-300'
                    }`}
                  >
                    {netInfo.online ? `En línea · ${netInfo.effectiveType}` : 'Sin conexión'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 text-xs font-mono">
                  <label className="space-y-1">
                    <span className="text-[11px] text-neutral-400">Nombre de red Wi-Fi</span>
                    <input
                      ref={wifiInputRef}
                      type="text"
                      value={wifiLabel}
                      onChange={(e) => setWifiLabel(e.target.value)}
                      placeholder="Etiqueta de tu red Wi-Fi"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-emerald-500/30 text-white placeholder-neutral-500 focus:outline-none focus:border-[#00ff66]"
                    />
                  </label>
                  <div className="p-3 rounded-xl bg-black/50 border border-neutral-800 space-y-0.5">
                    <div className="text-[10px] text-neutral-400">Tipo de red detectada</div>
                    <div className="text-white">{netInfo.type}</div>
                    {typeof netInfo.downlink === 'number' && (
                      <div className="text-[10px] text-emerald-300">
                        Velocidad aprox: {netInfo.downlink} Mbps
                      </div>
                    )}
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-[11px] text-emerald-200 leading-relaxed">
                    Si un pago se vence, la plataforma no se bloquea: la sincronización local de{' '}
                    <strong>wesxapp ↔ WhatsApp</strong> y <strong>LDtel ↔ Telegram</strong> sigue igual.
                  </div>
                </div>
              </div>

              {/* Televisión (Cast real con Remote Playback API) */}
              <div ref={tvSectionRef}>
                <VaultTvCastPanel
                  videoRef={tvVideoRef}
                  cast={tvCast}
                  selectedVideoUrl={tvVideoUrl}
                  onChangeVideoUrl={(url) => setTvVideoUrl(url)}
                />
              </div>
            </div>
          )}

          {vault1SubTab === 'chromium' && <ChromiumCodeSearch onAskSeta={onAskSeta} />}
          {vault1SubTab === 'intent' && <IntentStudio onAskSeta={onAskSeta} />}
        </div>
      )}

      {/* ==================== SEGUNDA BÓVEDA: ENTRADA ChaTLD ==================== */}
      {activeVault === 'vault2' && (
        <>
          {!vault2Unlocked ? (
            <div className="max-w-md mx-auto py-4">
              <div className="rounded-3xl border border-sky-400/50 bg-neutral-950/92 p-6 space-y-5 shadow-[0_0_32px_rgba(56,189,248,0.2)]">
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className="w-14 h-14 rounded-2xl bg-sky-950/80 border-2 border-sky-400/70 flex items-center justify-center text-sky-300">
                    <Lock className="w-7 h-7" />
                  </div>
                  <h2 className="text-base font-extrabold font-mono text-white">
                    Segunda Bóveda · Entrada ChaTLD
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Confirma tu número y contraseña de 6 dígitos para acceder al componente de Mobile Store.
                  </p>
                </div>

                <form onSubmit={handleUnlockVault2} className="space-y-3.5">
                  <input
                    type="tel"
                    value={vault2PhoneInput}
                    onChange={(e) => setVault2PhoneInput(e.target.value)}
                    placeholder="+52 ..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-sky-500/40 text-sm font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-sky-300"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={vault2PinInput}
                    onChange={(e) => setVault2PinInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                    placeholder="••••••"
                    autoComplete="off"
                    className="w-full px-3.5 py-3 rounded-xl bg-black/70 border border-sky-500/45 text-center text-lg font-mono tracking-[0.55em] text-sky-300 placeholder-neutral-600 focus:outline-none focus:border-sky-300"
                  />
                  {vault2Error && (
                    <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/45 text-xs text-rose-200">
                      {vault2Error}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={isVerifying2 || vault2PinInput.length !== 6}
                    className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-45 text-black font-extrabold font-mono text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>{isVerifying2 ? 'Verificando...' : 'Abrir Entrada ChaTLD'}</span>
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-sky-400/50 bg-neutral-950/90 p-5 sm:p-6 space-y-5 shadow-[0_0_30px_rgba(56,189,248,0.16)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-500/25 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-sky-950 border border-sky-400/60 flex items-center justify-center text-sky-300">
                    <FileCode2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold font-mono text-white">
                      {CHATLD_COMPONENT.nombre} · Mobile Store
                    </h2>
                    <p className="text-xs font-mono text-sky-300">{CHATLD_COMPONENT.tipo}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-sky-500/15 border border-sky-400/45 text-sky-200">
                  Datos: {CHATLD_COMPONENT.datos} · +{OWNER_PHONE_CLEAN}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-black/55 border border-sky-500/25">
                  <div className="text-[10px] text-neutral-400 uppercase">nombre</div>
                  <div className="text-white font-bold mt-0.5">{CHATLD_COMPONENT.nombre}</div>
                </div>
                <div className="p-3 rounded-xl bg-black/55 border border-sky-500/25">
                  <div className="text-[10px] text-neutral-400 uppercase">tipo</div>
                  <div className="text-sky-200 mt-0.5">{CHATLD_COMPONENT.tipo}</div>
                </div>
                <div className="p-3 rounded-xl bg-black/55 border border-sky-500/25">
                  <div className="text-[10px] text-neutral-400 uppercase">datos</div>
                  <div className="text-[#00ff66] font-bold mt-0.5">{CHATLD_COMPONENT.datos}</div>
                </div>
              </div>

              {/* Python Component Block */}
              <div className="rounded-xl border border-sky-500/35 bg-black/80 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-sky-950/50 border-b border-sky-500/25 text-xs font-mono">
                  <span className="text-sky-200">entrada_chatld_mobile_store.py</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyPython}
                      className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-sky-500/35 text-sky-200 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedScript ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedScript ? 'Copiado' : 'Copiar'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRunComponentPreview}
                      className="px-2.5 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-black font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      <span>Ejecutar</span>
                    </button>
                  </div>
                </div>
                <pre className="p-4 text-xs font-mono text-emerald-200 overflow-x-auto leading-relaxed">
                  {CHATLD_PYTHON_SCRIPT}
                </pre>
                {scriptOutput.length > 0 && (
                  <div className="border-t border-sky-500/25 bg-neutral-950/95 p-3 font-mono text-xs text-sky-200 space-y-1">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500">
                      Salida del componente
                    </div>
                    {scriptOutput.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bridge Actions */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={onOpenLDtel}
                  className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-black font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Abrir LDtel (Telegram)</span>
                </button>
                <a
                  href={tgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-sky-950 hover:bg-sky-900 border border-sky-400/50 text-sky-200 font-mono text-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Telegram +{OWNER_PHONE_CLEAN}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-[#00ff66]/50 text-[#00ff66] font-mono text-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>WhatsApp +{OWNER_PHONE_CLEAN}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
