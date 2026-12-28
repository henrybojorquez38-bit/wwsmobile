import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Copy,
  Eye,
  Link2,
  Phone,
  Sparkles,
  User,
  Users,
  Heart,
  EyeOff,
  SlidersHorizontal,
  Clock,
  ExternalLink,
  X,
} from 'lucide-react';
import { ChatContact, MsndigitalAccount } from '../../types';
import {
  PermissionsSyncPanel,
  ImportedDeviceContact,
} from '../shared/PermissionsSyncPanel';

export type StatusDuration = '1d' | '7d' | '3m';
export type StatusVisibility = 'nadie' | 'grupo' | 'contactos' | 'favoritos' | 'ajustes';

export interface WexProfileSettings {
  displayName: string;
  customAccountHandle: string; // e.g. scaner@botsito-codm
  photoUrl?: string;
  statusEmoji: string;
  statusText: string;
  statusDuration: StatusDuration;
  statusVisibility: StatusVisibility;
  statusUpdatedAt?: string;
  allowedContactIds: string[];
  phoneNumber: string;
  whatsappLinked: boolean;
}

export const DEFAULT_WEX_PROFILE: WexProfileSettings = {
  displayName: '',
  customAccountHandle: '',
  photoUrl: undefined,
  statusEmoji: '💻',
  statusText: 'Trabajando',
  statusDuration: '1d',
  statusVisibility: 'contactos',
  statusUpdatedAt: undefined,
  allowedContactIds: [],
  phoneNumber: '',
  whatsappLinked: false,
};

const STATUS_SUGGESTIONS: Array<{ emoji: string; label: string }> = [
  { emoji: '⏳', label: 'Ausente por un tiempo' },
  { emoji: '😴', label: 'Durmiendo' },
  { emoji: '💻', label: 'Trabajando' },
  { emoji: '🌐', label: 'De viaje' },
  { emoji: '🦾', label: 'En el gym' },
];

const DURATION_OPTIONS: Array<{ id: StatusDuration; label: string }> = [
  { id: '1d', label: '1 día' },
  { id: '7d', label: '7 días' },
  { id: '3m', label: '3 meses' },
];

const VISIBILITY_OPTIONS: Array<{
  id: StatusVisibility;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'nadie', label: 'Nadie', desc: 'Solo visible para ti', icon: EyeOff },
  { id: 'grupo', label: 'Tu grupo', desc: 'Miembros de tu grupo en wex', icon: Users },
  { id: 'contactos', label: 'Contactos', desc: 'Todos tus contactos guardados', icon: User },
  { id: 'favoritos', label: 'Favoritos', desc: 'Solo tus contactos favoritos', icon: Heart },
  {
    id: 'ajustes',
    label: 'Ajustes',
    desc: 'Elige quién puede o no verlo',
    icon: SlidersHorizontal,
  },
];

interface WexSettingsPageProps {
  isOpen: boolean;
  onClose: () => void;
  account: MsndigitalAccount;
  profile: WexProfileSettings;
  currentAvatarUrl?: string;
  onSaveProfile: (next: WexProfileSettings) => void;
}

const LEGACY_DEMO_IDS = new Set([
  'seta-ai',
  'sofia-valenzuela',
  'chromium-core',
  'carlos-mendez',
  'lucia-tanaka',
]);

function loadCustomContacts(): ChatContact[] {
  try {
    const raw = localStorage.getItem('wwsmobile_custom_contacts');
    const custom = raw ? (JSON.parse(raw) as ChatContact[]) : [];
    return custom.filter((c) => !c.isAi && !LEGACY_DEMO_IDS.has(c.id));
  } catch {
    return [];
  }
}

export const WexSettingsPage: React.FC<WexSettingsPageProps> = ({
  isOpen,
  onClose,
  account,
  profile,
  currentAvatarUrl,
  onSaveProfile,
}) => {
  const [displayName, setDisplayName] = useState(
    profile.displayName || (account.aiHandleConfirmed ? account.aiHandle : '')
  );
  const [customAccountHandle, setCustomAccountHandle] = useState(profile.customAccountHandle);
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl || currentAvatarUrl || '');
  const [statusEmoji, setStatusEmoji] = useState(profile.statusEmoji);
  const [statusText, setStatusText] = useState(profile.statusText);
  const [customStatusInput, setCustomStatusInput] = useState('');
  const [statusDuration, setStatusDuration] = useState<StatusDuration>(profile.statusDuration);
  const [statusVisibility, setStatusVisibility] = useState<StatusVisibility>(
    profile.statusVisibility
  );
  const [isVisibilityOpen, setIsVisibilityOpen] = useState(false);
  const [allowedContactIds, setAllowedContactIds] = useState<string[]>(profile.allowedContactIds);
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber || account.phoneNumber || '');
  const [whatsappLinked, setWhatsappLinked] = useState(
    profile.whatsappLinked || Boolean(profile.phoneNumber || account.phoneNumber)
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [contactsVersion, setContactsVersion] = useState(0);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const availableContacts = React.useMemo(() => loadCustomContacts(), [contactsVersion]);

  const handleImportWaContacts = (picked: ImportedDeviceContact[]) => {
    try {
      const raw = localStorage.getItem('wwsmobile_custom_contacts');
      const existing = raw ? (JSON.parse(raw) as ChatContact[]) : [];
      const existingPhones = new Set(existing.map((c) => (c.phone || '').replace(/[^0-9]/g, '')));
      const additions: ChatContact[] = picked
        .filter((p) => {
          const digits = p.tel.replace(/[^0-9]/g, '');
          return !digits || !existingPhones.has(digits);
        })
        .map((p, idx) => ({
          id: `wa-dev-${Date.now()}-${idx}`,
          name: p.name,
          handle: p.tel ? `@${p.tel.replace(/[^0-9]/g, '')}` : '@contacto',
          phone: p.tel || undefined,
          avatar: '',
          status: 'offline',
          lastMessage: 'Contacto importado del dispositivo',
          lastTime: 'Nuevo',
          unread: 0,
          isAi: false,
          about: 'Importado desde permisos de contactos',
        }));
      if (additions.length > 0) {
        localStorage.setItem('wwsmobile_custom_contacts', JSON.stringify([...additions, ...existing]));
        window.dispatchEvent(new Event('wwsmobile_contacts_updated'));
        setContactsVersion((v) => v + 1);
      }
    } catch {}
  };

  if (!isOpen) return null;

  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  const waMeUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : '';
  const activeVisMeta =
    VISIBILITY_OPTIONS.find((v) => v.id === statusVisibility) || VISIBILITY_OPTIONS[2];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSelectSuggestion = (emoji: string, label: string) => {
    setStatusEmoji(emoji);
    setStatusText(label);
    setCustomStatusInput('');
  };

  const handleApplyCustomStatus = () => {
    const trimmed = customStatusInput.trim();
    if (!trimmed) return;
    setStatusText(trimmed);
    setCustomStatusInput('');
  };

  const toggleAllowedContact = (id: string) => {
    setAllowedContactIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyWaLink = () => {
    if (!waMeUrl) return;
    navigator.clipboard?.writeText(waMeUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleSave = () => {
    const finalStatusText = customStatusInput.trim() || statusText.trim() || 'Disponible';
    const next: WexProfileSettings = {
      displayName: displayName.trim(),
      customAccountHandle: customAccountHandle.trim(),
      photoUrl: photoUrl || undefined,
      statusEmoji: statusEmoji || '✨',
      statusText: finalStatusText,
      statusDuration,
      statusVisibility,
      statusUpdatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      allowedContactIds,
      phoneNumber: phoneNumber.trim(),
      whatsappLinked: Boolean(whatsappLinked && cleanPhone),
    };
    onSaveProfile(next);
    setStatusText(finalStatusText);
    setCustomStatusInput('');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const durationLabel = DURATION_OPTIONS.find((d) => d.id === statusDuration)?.label || '1 día';
  const liveAgentHandle = account.aiHandle
    ? `${account.aiHandle}@wwsmobile.ai`
    : '§ETA ★ · Agente activo';

  return (
    <div className="fixed inset-0 z-50 bg-[#040c08]/97 backdrop-blur-2xl overflow-y-auto text-white font-sans">
      {/* Subtle Matrix ambient aura */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_15%,rgba(0,255,102,0.14),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(16,185,129,0.1),transparent_50%)]" />

      <div className="relative z-10 min-h-screen w-full max-w-2xl mx-auto flex flex-col px-4 sm:px-6 py-4 pb-10 space-y-6">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-emerald-500/25">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-emerald-500/35 text-xs font-mono text-emerald-300 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a wex</span>
          </button>

          <h1 className="text-sm sm:text-base font-extrabold font-mono text-white tracking-wide">
            Ajustes de wex
          </h1>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-emerald-500/30 text-neutral-300 hover:text-white cursor-pointer"
            title="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Circle with Active Emoji Status + Real-time Agent */}
        <div className="flex flex-col items-center text-center space-y-3 pt-2">
          <div className="relative">
            <div className="w-28 h-28 rounded-full p-[3px] bg-gradient-to-tr from-[#00ff66] via-emerald-300 to-teal-400 shadow-[0_0_30px_rgba(0,255,102,0.4)]">
              <div className="w-full h-full rounded-full overflow-hidden bg-neutral-950 flex items-center justify-center">
                {photoUrl ? (
                  <img src={photoUrl} alt="Perfil" className="w-full h-full object-cover" />
                ) : (
                  <img
                    src="/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg"
                    alt="Perfil"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>

            {/* Status Emoji directly on the profile circle */}
            <div
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-neutral-950 border-2 border-[#00ff66] shadow-[0_0_14px_rgba(0,255,102,0.5)] flex items-center gap-1 max-w-[180px]"
              title={statusText}
            >
              <span className="text-sm leading-none">{statusEmoji}</span>
              <span className="text-[10px] font-mono text-emerald-200 truncate">{statusText}</span>
            </div>

            {/* Gallery Picker button */}
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="absolute top-0 right-0 w-9 h-9 rounded-full bg-[#00ff66] hover:bg-emerald-300 text-black border-2 border-[#040c08] flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105"
              title="Cambiar foto de perfil"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>

          {/* Live Agent Pill */}
          <div className="pt-2 flex flex-col items-center gap-1">
            <div className="text-base font-extrabold text-white">
              {displayName || 'Tu perfil en wex'}
            </div>
            {customAccountHandle && (
              <div className="text-xs font-mono text-emerald-300">
                {customAccountHandle.startsWith('@')
                  ? customAccountHandle
                  : customAccountHandle.includes('@')
                  ? customAccountHandle
                  : `@${customAccountHandle}`}
              </div>
            )}
            <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-[#00ff66]/45 text-[11px] font-mono text-[#00ff66]">
              <span className="w-2 h-2 rounded-full bg-[#00ff66] animate-pulse" />
              <Sparkles className="w-3 h-3" />
              <span>Agente en tiempo real: {liveAgentHandle}</span>
            </div>
          </div>
        </div>

        {/* Name & Custom @ Account */}
        <div className="space-y-3 p-4 rounded-2xl bg-neutral-900/65 border border-emerald-500/25">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
            Identidad de tu cuenta
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-[11px] font-mono text-neutral-300">Tu nombre</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Escribe tu nombre"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-emerald-500/30 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#00ff66]"
              />
            </label>

            <label className="space-y-1">
              <span className="text-[11px] font-mono text-neutral-300">
                Nombre de cuenta (@)
              </span>
              <input
                type="text"
                value={customAccountHandle}
                onChange={(e) => setCustomAccountHandle(e.target.value)}
                placeholder="scaner@botsito-codm"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-emerald-500/30 text-xs font-mono text-emerald-200 placeholder-neutral-500 focus:outline-none focus:border-[#00ff66]"
              />
            </label>
          </div>
        </div>

        {/* Share Emoji Status + Duration (1 día, 7 días, 3 meses) + Visibility */}
        <div className="space-y-4 p-4 rounded-2xl bg-neutral-900/65 border border-emerald-500/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
                Compartir tu estado con emojis
              </div>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Se muestra directamente en el círculo de tu perfil · {durationLabel} ·{' '}
                {activeVisMeta.label}
              </p>
            </div>
          </div>

          {/* Duration buttons + Who can see it button side-by-side */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Duration: 1 día, 7 días, 3 meses */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusDuration(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-mono border cursor-pointer transition-all ${
                    statusDuration === opt.id
                      ? 'bg-[#00ff66] text-black font-bold border-emerald-200 shadow-[0_0_12px_rgba(0,255,102,0.35)]'
                      : 'bg-black/50 text-neutral-300 border-emerald-500/30 hover:border-[#00ff66]/60 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Visibility Button: Quién puede verlo */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsVisibilityOpen((prev) => !prev)}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-950/75 hover:bg-emerald-900 border border-[#00ff66]/55 text-xs font-mono text-emerald-200 flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-[#00ff66]" />
                <span>Quién puede verlo: {activeVisMeta.label}</span>
              </button>

              {isVisibilityOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-neutral-950/98 border border-emerald-500/50 shadow-2xl p-2 space-y-1 z-30">
                  {VISIBILITY_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = statusVisibility === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setStatusVisibility(opt.id);
                          if (opt.id !== 'ajustes') setIsVisibilityOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#00ff66] text-black font-bold'
                            : 'text-neutral-200 hover:bg-neutral-900'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-black' : 'text-emerald-400'}`} />
                        <div className="min-w-0">
                          <div className="font-mono leading-tight">{opt.label}</div>
                          <div
                            className={`text-[10px] truncate ${
                              active ? 'text-black/75' : 'text-neutral-400'
                            }`}
                          >
                            {opt.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Custom visibility checklist when "Ajustes" is chosen */}
          {statusVisibility === 'ajustes' && (
            <div className="p-3 rounded-xl bg-black/50 border border-emerald-500/30 space-y-2">
              <div className="text-[11px] font-mono text-emerald-300">
                Elige quién puede ver tu estado:
              </div>
              {availableContacts.length === 0 ? (
                <p className="text-[11px] font-mono text-neutral-400">
                  Aún no tienes contactos guardados. Agrega o importa contactos abajo para elegir quién puede ver tu estado.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {availableContacts.map((c) => {
                    const checked = allowedContactIds.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-neutral-900/75 border border-neutral-800 cursor-pointer text-xs text-neutral-200"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAllowedContact(c.id)}
                          className="accent-[#00ff66]"
                        />
                        <span className="truncate">{c.name}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Exact Emoji Status Suggestions */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono text-neutral-400">Sugerencias rápidas</div>
            <div className="flex flex-wrap gap-2">
              {STATUS_SUGGESTIONS.map((s) => {
                const selected = statusEmoji === s.emoji && statusText === s.label;
                return (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => handleSelectSuggestion(s.emoji, s.label)}
                    className={`px-3 py-1.5 rounded-full text-xs border flex items-center gap-1.5 cursor-pointer transition-all ${
                      selected
                        ? 'bg-[#00ff66]/20 border-[#00ff66] text-white font-bold shadow-[0_0_12px_rgba(0,255,102,0.3)]'
                        : 'bg-black/55 border-neutral-700 text-neutral-200 hover:border-emerald-400'
                    }`}
                  >
                    <span>{s.emoji}</span>
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom status input bar */}
          <div className="flex gap-2">
            <input
              type="text"
              value={customStatusInput}
              onChange={(e) => setCustomStatusInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApplyCustomStatus()}
              placeholder="Escribe tu estado personal..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-black/60 border border-emerald-500/35 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#00ff66]"
            />
            <button
              type="button"
              onClick={handleApplyCustomStatus}
              disabled={!customStatusInput.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-[#00ff66] disabled:opacity-40 text-[#00ff66] hover:text-black border border-[#00ff66]/55 text-xs font-mono font-bold cursor-pointer transition-colors"
            >
              Usar
            </button>
          </div>
        </div>

        {/* Below Status: Phone Number */}
        <div className="space-y-2.5 p-4 rounded-2xl bg-neutral-900/65 border border-emerald-500/25">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" />
            <span>Tu número de teléfono</span>
          </div>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Agrega tu número de teléfono"
            className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-emerald-500/30 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-[#00ff66]"
          />
        </div>

        {/* Below Phone Number: WhatsApp Link Status */}
        <div className="space-y-3 p-4 rounded-2xl bg-neutral-900/65 border border-emerald-500/25">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5" />
              <span>Enlace con WhatsApp</span>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappLinked && Boolean(cleanPhone)}
                disabled={!cleanPhone}
                onChange={(e) => setWhatsappLinked(e.target.checked)}
                className="accent-[#00ff66]"
              />
              <span
                className={
                  whatsappLinked && cleanPhone ? 'text-[#00ff66] font-bold' : 'text-neutral-400'
                }
              >
                {whatsappLinked && cleanPhone ? 'Enlazado' : 'Sin enlazar'}
              </span>
            </label>
          </div>

          {cleanPhone && whatsappLinked ? (
            <div className="p-3 rounded-xl bg-emerald-950/50 border border-[#00ff66]/40 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono text-emerald-200 truncate">{waMeUrl}</div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyWaLink}
                  className="px-2.5 py-1 rounded-lg bg-black/60 hover:bg-black border border-emerald-500/40 text-[11px] font-mono text-emerald-200 flex items-center gap-1 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedLink ? 'Copiado' : 'Copiar'}</span>
                </button>
                <a
                  href={waMeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-[#00ff66] hover:bg-emerald-300 text-black font-bold text-[11px] font-mono flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Abrir</span>
                </a>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-400">
              {cleanPhone
                ? 'Activa la casilla para enlazar tu cuenta con WhatsApp.'
                : 'Agrega tu número de teléfono arriba para generar el enlace con WhatsApp.'}
            </p>
          )}
        </div>

        {/* Permissions: Contacts & Location + 60-digit Encryption Reference */}
        <PermissionsSyncPanel
          channel="whatsapp"
          targetHandleOrPhone={phoneNumber || account.phoneNumber}
          onImportContacts={handleImportWaContacts}
        />

        {/* Save Button */}
        <div className="flex items-center justify-between gap-3 pt-1">
          {savedToast ? (
            <span className="text-xs font-mono text-[#00ff66] flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              <span>¡Ajustes de wex guardados!</span>
            </span>
          ) : (
            <span className="text-[11px] font-mono text-neutral-400">
              Guardado en tu dispositivo
            </span>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black font-extrabold text-xs font-mono cursor-pointer shadow-[0_0_20px_rgba(0,255,102,0.4)] transition-all"
          >
            Guardar ajustes de wex
          </button>
        </div>
      </div>
    </div>
  );
};
