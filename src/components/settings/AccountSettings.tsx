import React, { useState } from 'react';
import {
  Settings,
  UserCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  Phone,
  Mail,
  Shield,
  LogOut,
  MessageSquare,
} from 'lucide-react';
import { MsndigitalAccount } from '../../types';
import { RESERVED_AI_HANDLES } from '../../data/aiBrainDefaults';

interface AccountSettingsProps {
  account: MsndigitalAccount;
  claimedHandles: string[];
  showFloatingGlobe: boolean;
  onToggleFloatingGlobe: (show: boolean) => void;
  onClaimAiHandle: (handle: string) => void;
  onVerifyPhone: (phone: string) => void;
  onLogout: () => void;
  onOpenWhatsApp: () => void;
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
}) => {
  const [nameInput, setNameInput] = useState(account.aiHandle || '');
  const [phoneInput, setPhoneInput] = useState(account.phoneNumber || '+52 ');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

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
    if (validation.status !== 'valid') return;
    onClaimAiHandle(nameInput);
    setSavedNotice(`Cuenta IA "${nameInput}@wwsmobile.ai" confirmada y activada en el globo flotante.`);
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handlePhoneVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneInput.replace(/[^0-9]/g, '').length < 8) return;
    onVerifyPhone(phoneInput.trim());
    setSavedNotice('Número de teléfono verificado correctamente.');
    setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 font-sans">
      {/* Header */}
      <div className="rounded-2xl border border-emerald-500/30 bg-neutral-950/85 backdrop-blur-xl p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Ajustes · Cuentas</h2>
              <p className="text-xs text-neutral-400">
                Configura tu cuenta personal sin número (@wwsmobile.ai), correo msncorreodigital y teléfono
              </p>
            </div>
          </div>

          {account.isLoggedIn && (
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-rose-950/60 border border-neutral-700 hover:border-rose-500/50 text-xs text-neutral-300 hover:text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          )}
        </div>

        {/* Section 1: Cuenta personal sin número (@wwsmobile.ai) */}
        <form onSubmit={handleAcceptHandle} className="space-y-4">
          <div className="p-5 rounded-2xl bg-neutral-900/75 border border-emerald-500/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Cuenta personal sin número (@wwsmobile.ai)</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Este será el identificador de tu IA personal en la plataforma y en el globo flotante.
                </p>
              </div>
              {account.aiHandleConfirmed && (
                <span className="text-xs font-mono font-semibold text-emerald-400">
                  Activa: {account.aiHandle}@wwsmobile.ai
                </span>
              )}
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
                Aceptar
              </button>

              {account.aiHandleConfirmed && (
                <div className="flex items-center gap-3">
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
                    <span>Ir a wwsmobile chat</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>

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

          <form
            onSubmit={handlePhoneVerify}
            className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-2"
          >
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Confirmación de Teléfono</span>
              </span>
              <span className={account.phoneVerified ? 'text-emerald-400' : 'text-amber-400'}>
                {account.phoneVerified ? 'Verificado' : 'Pendiente'}
              </span>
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
                {account.phoneVerified ? 'Actualizar' : 'Verificar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
