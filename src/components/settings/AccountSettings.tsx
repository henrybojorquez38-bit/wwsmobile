import React, { useState } from 'react';
import {
  Settings,
  CheckCircle2,
  XCircle,
  Sparkles,
  Phone,
  Mail,
  Shield,
  LogOut,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  CircleDot,
  Users,
  Unlock,
  X,
  Trash2,
} from 'lucide-react';
import { MsndigitalAccount } from '../../types';
import { RESERVED_AI_HANDLES } from '../../data/aiBrainDefaults';
import { GreenCubeLogo } from '../sxcaner/WwsmobileSxcaner';

interface AccountSettingsProps {
  account: MsndigitalAccount;
  claimedHandles: string[];
  showFloatingGlobe: boolean;
  onToggleFloatingGlobe: (show: boolean) => void;
  onClaimAiHandle: (handle: string) => void;
  onVerifyPhone: (phone: string) => void;
  onLogout: () => void;
  onOpenWhatsApp: () => void;
  onOpenSxcaner?: () => void;
  onOpenWexSettings?: () => void;
  onClose?: () => void;
}

function getCubeMessageCount(): number {
  try {
    const raw = localStorage.getItem('wesxapp_cube_messages');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((m: { id?: string }) => m?.id !== 'cube-1').length
      : 0;
  } catch {
    return 0;
  }
}

export const AccountSettings: React.FC<AccountSettingsProps> = ({
  account,
  claimedHandles,
  showFloatingGlobe,
  onToggleFloatingGlobe,
  onClaimAiHandle,
  onVerifyPhone,
  onLogout,
  onOpenWhatsApp,
  onOpenSxcaner,
  onOpenWexSettings,
  onClose,
}) => {
  const [cubeCount, setCubeCount] = useState<number>(() => getCubeMessageCount());
  const [nameInput, setNameInput] = useState(account.aiHandle || '');
  const [phoneInput, setPhoneInput] = useState(account.phoneNumber || '+52 ');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleClearCubeMessages = () => {
    try {
      localStorage.setItem('wesxapp_cube_messages', JSON.stringify([]));
      window.dispatchEvent(new Event('wesxapp_cube_messages_updated'));
    } catch {}
    setCubeCount(0);
    setSavedNotice('Historial del cubo limpiado en este dispositivo.');
    setTimeout(() => setSavedNotice(null), 3000);
  };

  // Real-time validation detector for @wwsmobile.ai
  const validateHandle = (val: string): { status: 'empty' | 'error' | 'valid'; message: string } => {
    if (!val) {
      return {
        status: 'empty',
        message: 'Escribe un nombre (mínimo 4 caracteres: solo minúsculas, números, - o _)',
      };
    }
    if (/[A-Z]/.test(val)) {
      return {
        status: 'error',
        message: 'No se permiten letras en mayúscula. Usa únicamente minúsculas.',
      };
    }
    if (/[^a-z0-9_-]/.test(val)) {
      return {
        status: 'error',
        message: 'No se permiten puntos, espacios ni signos especiales. Solo minúsculas, números, - o _.',
      };
    }
    if (val.length < 4) {
      return {
        status: 'error',
        message: `Faltan ${4 - val.length} caracteres (mínimo 4 letras o números).`,
      };
    }
    const allTaken = new Set([
      ...RESERVED_AI_HANDLES,
      ...claimedHandles.filter((h) => h !== account.aiHandle),
    ]);
    if (allTaken.has(val)) {
      return {
        status: 'error',
        message: `El nombre "${val}@wwsmobile.ai" ya existe. Elige otro disponible.`,
      };
    }
    return {
      status: 'valid',
      message: `¡Disponible! "${val}@wwsmobile.ai" cumple todos los requisitos.`,
    };
  };

  const validation = validateHandle(nameInput);

  const handleAcceptHandle = (e: React.FormEvent) => {
    e.preventDefault();
    if (account.aiHandleConfirmed || validation.status !== 'valid') return;
    const chosen = nameInput;
    onClaimAiHandle(chosen);
    setNameInput('');
    setSavedNotice(`Cuenta IA "${chosen}@wwsmobile.ai" guardada de forma permanente.`);
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handlePhoneVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (account.phoneVerified || phoneInput.replace(/[^0-9]/g, '').length < 8) return;
    onVerifyPhone(phoneInput.trim());
    setPhoneInput('');
    setSavedNotice('Número de teléfono guardado correctamente.');
    setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#040c08]/97 backdrop-blur-2xl overflow-y-auto text-white font-sans">
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_15%_15%,rgba(0,255,102,0.12),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(234,88,12,0.08),transparent_50%)]" />

      <div className="relative z-10 min-h-screen w-full max-w-6xl mx-auto flex flex-col px-4 sm:px-6 lg:px-8 py-5 pb-12 gap-6">
        {/* Top Branch Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-500/25">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose || onOpenWhatsApp}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-900/85 hover:bg-neutral-800 border border-emerald-500/35 text-xs font-mono text-emerald-300 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver</span>
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Ajustes Generales · Wesxapp / LDtel
                </h2>
                <p className="text-xs text-neutral-400">
                  Configura tu cuenta personal (@wwsmobile.ai), correo msncorreodigital y teléfono
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {account.isLoggedIn && (
              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-rose-950/60 border border-neutral-700 hover:border-rose-500/50 text-xs text-neutral-300 hover:text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Cerrar sesión</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose || onOpenWhatsApp}
              className="p-2 rounded-xl bg-neutral-900/85 hover:bg-neutral-800 border border-emerald-500/30 text-neutral-300 hover:text-white cursor-pointer"
              title="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Full-width main content */}
        <div className="w-full rounded-2xl border border-emerald-500/30 bg-neutral-950/80 backdrop-blur-xl p-5 sm:p-6 shadow-2xl">
          {/* Ajustes unificados: Perfil wexigram + Chat del cubo integrado */}
          <div className="mb-6 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#041a0d] via-neutral-950 to-[#021308] border border-[#00ff66]/45 shadow-[0_0_24px_rgba(0,255,102,0.16)] space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-black border border-[#00ff66]/70 flex items-center justify-center p-2 shrink-0">
                  <GreenCubeLogo className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-black text-white font-mono">
                      Entorno unificado · wexigram + Cubo verde
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/90 border border-[#00ff66]/60 text-[10px] font-mono font-bold text-[#00ff66]">
                      <Unlock className="w-3 h-3" />
                      <span>{cubeCount} mensajes en el cubo</span>
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300 mt-1 max-w-2xl leading-relaxed">
                    El chat del cubo ahora vive dentro de wexigram junto a tus chats normales, Feed y Reels. Todo se gestiona desde este único panel de ajustes.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenWexSettings && (
                  <button
                    type="button"
                    onClick={onOpenWexSettings}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs font-mono cursor-pointer transition-colors"
                  >
                    Perfil y privacidad wexigram
                  </button>
                )}
                {onOpenSxcaner && (
                  <button
                    type="button"
                    onClick={onOpenSxcaner}
                    className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-[#00ff66]/50 text-[#00ff66] font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Ver cubo en wexigram</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClearCubeMessages}
                  disabled={cubeCount === 0}
                  className="px-3.5 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 disabled:opacity-40 border border-rose-500/40 text-rose-200 font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpiar cubo</span>
                </button>
              </div>
            </div>

            {savedNotice && (
              <div className="px-3 py-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-xs font-mono text-emerald-200">
                {savedNotice}
              </div>
            )}
          </div>

        {/* Section 1: Cuenta personal sin número (@wwsmobile.ai) */}
        {account.aiHandleConfirmed ? (
          <div className="p-5 rounded-2xl bg-neutral-900/75 border border-emerald-500/35 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Cuenta personal sin número (@wwsmobile.ai)</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Ya quedó guardada en tu cuenta. El formulario de registro se ocultó porque solo se captura una vez.
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-400">
                {account.aiHandle}@wwsmobile.ai
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showFloatingGlobe}
                  onChange={(e) => onToggleFloatingGlobe(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span>Mostrar globo flotante móvil</span>
              </label>

              <button
                type="button"
                onClick={onOpenWhatsApp}
                className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-emerald-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Ir al Chat de la entrada</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAcceptHandle} className="space-y-4">
            <div className="p-5 rounded-2xl bg-neutral-900/75 border border-emerald-500/30 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Cuenta personal sin número (@wwsmobile.ai)</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Este será el identificador de tu IA personal. Al guardarlo desaparecerá el formulario.
                  </p>
                </div>
              </div>

              {/* First input bar + fixed @wwsmobile.ai suffix */}
              <div>
                <label className="block text-xs font-mono text-neutral-300 mb-1.5">
                  Nombre de tu IA (ejemplo: whatsapp):
                </label>
                <div className="flex items-stretch rounded-xl overflow-hidden border border-neutral-700 focus-within:border-emerald-500 bg-neutral-950 transition-colors">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="escribe_tu_ia"
                    className="flex-1 min-w-0 px-4 py-3 bg-transparent text-sm font-mono text-white placeholder-neutral-600 focus:outline-none"
                  />
                  <div className="px-3.5 py-3 bg-neutral-900 border-l border-neutral-800 text-xs sm:text-sm font-mono font-semibold text-emerald-400 flex items-center shrink-0 select-none">
                    @wwsmobile.ai
                  </div>
                </div>
              </div>

              {/* Live Validation Detector Bar (Red on error/taken, Green on valid) */}
              <div
                className={`p-3 rounded-xl border text-xs font-mono flex items-center gap-2.5 transition-all ${
                  validation.status === 'error'
                    ? 'bg-rose-950/60 border-rose-500 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
                    : validation.status === 'valid'
                    ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(0,255,102,0.25)]'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                }`}
              >
                {validation.status === 'error' ? (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                ) : validation.status === 'valid' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Shield className="w-4 h-4 text-neutral-500 shrink-0" />
                )}
                <span>{validation.message}</span>
              </div>

              {/* Accept Button underneath */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  disabled={validation.status !== 'valid'}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-neutral-800 disabled:text-neutral-500 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,255,102,0.3)] disabled:shadow-none cursor-pointer disabled:cursor-not-allowed"
                >
                  Guardar
                </button>
              </div>
            </div>
          </form>
        )}

        {savedNotice && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Section 2: msndigital & Phone Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-2">
            <div className="text-xs font-mono text-neutral-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cuenta msncorreodigital vinculada</span>
            </div>
            <div className="text-sm font-semibold text-white">
              {account.isLoggedIn ? account.email : 'No iniciada'}
            </div>
            <div className="text-xs text-neutral-400">
              Ecosistema: https://msn-correodigital.ai.studio/
            </div>
          </div>

          {account.phoneVerified ? (
            <div className="p-4 rounded-xl bg-neutral-900/60 border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Confirmación de Teléfono</span>
                </span>
                <span className="text-emerald-400">Guardado</span>
              </div>
              <div className="text-sm font-mono font-semibold text-white">
                {account.phoneNumber}
              </div>
              <div className="text-xs text-neutral-400">
                Registrado de forma permanente (solo se captura una vez).
              </div>
            </div>
          ) : (
            <form
              onSubmit={handlePhoneVerify}
              className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-2"
            >
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Confirmación de Teléfono</span>
                </span>
                <span className="text-amber-400">Pendiente</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+52 55 1234 5678"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-700 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};
