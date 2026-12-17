import React, { useState } from 'react';
import {
  ExternalLink,
  Mail,
  Lock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Phone,
  Inbox,
  History,
  Sparkles,
  ArrowRight,
  Shield,
  UserCheck,
  KeyRound,
  MessageSquare,
} from 'lucide-react';
import { MsndigitalAccount } from '../../types';
import { RESERVED_AI_HANDLES } from '../../data/aiBrainDefaults';

interface WwsmobilePortalProps {
  account: MsndigitalAccount;
  claimedHandles: string[];
  hasSavedAccounts: boolean;
  onRegisterMsncorreodigital: (email: string, password: string) => void;
  onLoginExisting: (identifier: string, password: string) => string | null;
  onVerifyPhone: (phone: string) => void;
  onClaimAiHandle: (handle: string) => void;
  onEnterWwsmobileChat: () => void;
}

export const WwsmobilePortal: React.FC<WwsmobilePortalProps> = ({
  account,
  claimedHandles,
  hasSavedAccounts,
  onRegisterMsncorreodigital,
  onLoginExisting,
  onVerifyPhone,
  onClaimAiHandle,
  onEnterWwsmobileChat,
}) => {
  const [showLoginBar, setShowLoginBar] = useState(hasSavedAccounts);
  const [authTab, setAuthTab] = useState<'returning' | 'first-time'>(
    hasSavedAccounts ? 'returning' : 'first-time'
  );

  // First-time msncorreodigital password creation
  const [emailInput, setEmailInput] = useState(account.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Returning user login (email OR phone OR @wwsmobile.ai + password)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [authError, setAuthError] = useState<string | null>(null);

  // Step 1 (Phone) & Step 2 (@wwsmobile.ai)
  const [phoneInput, setPhoneInput] = useState(account.phoneNumber || '+52 ');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [handleInput, setHandleInput] = useState(account.aiHandle || '');

  // Dynamic time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return '✌️ ¡Buenos días!';
    if (hour >= 12 && hour < 19) return '✌️ ¡Buenas tardes!';
    return '✌️ ¡Buenas noches!';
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

  const handleValidation = validateHandle(handleInput);

  const handleConfirmFirstTime = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const trimmedEmail = emailInput.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setAuthError('Ingresa un correo electrónico válido de msncorreodigital.');
      return;
    }
    if (newPassword.length < 6) {
      setAuthError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setAuthError('Las contraseñas no coinciden. Verifica la confirmación.');
      return;
    }

    onRegisterMsncorreodigital(trimmedEmail, newPassword);
    setNewPassword('');
    setConfirmPassword('');
    setShowLoginBar(false);
  };

  const handleConfirmReturning = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!loginIdentifier.trim()) {
      setAuthError('Ingresa tu correo msncorreodigital, número de celular o cuenta @wwsmobile.ai.');
      return;
    }
    if (!loginPassword) {
      setAuthError('Ingresa la contraseña que registraste al iniciar sesión.');
      return;
    }

    const err = onLoginExisting(loginIdentifier.trim(), loginPassword);
    if (err) {
      setAuthError(err);
      return;
    }
    setLoginPassword('');
    setShowLoginBar(false);
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);
    const digits = phoneInput.replace(/[^0-9]/g, '');
    if (digits.length < 8) {
      setPhoneError('Ingresa un número de celular válido (mínimo 8 dígitos).');
      return;
    }
    onVerifyPhone(phoneInput.trim());
  };

  const handleAcceptAiHandle = (e: React.FormEvent) => {
    e.preventDefault();
    if (handleValidation.status !== 'valid') return;
    onClaimAiHandle(handleInput);
  };

  const isRegistrationComplete = account.phoneVerified && account.aiHandleConfirmed;

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 font-sans">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/40 bg-neutral-950/85 backdrop-blur-2xl p-6 md:p-10 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Emblem cleanly cropped without green bottom letters + wwsmobile */}
          <div className="lg:col-span-5 flex flex-col items-center text-center">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full p-1 bg-gradient-to-tr from-emerald-500 via-green-300 to-teal-500 shadow-[0_0_40px_rgba(0,255,102,0.45)]">
              <div className="w-full h-full rounded-full overflow-hidden bg-black relative">
                <img
                  src="/assets/aistudio/Meta_AI_AQMTzxeQECViD2Ogw1KeZsBB64k7Esym6HUzYsiLVniNb4UXIBs9JBm5W1Gsrjw9qeEDglOUvD08dQO035Hsf07c_20261210_071645_46318f64.jpg"
                  alt="wwsmobile Android Cyber Emblem"
                  className="w-[178%] h-[178%] max-w-none absolute left-1/2 -translate-x-1/2 top-[-18.5%] pointer-events-none select-none"
                />
              </div>
            </div>

            <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-mono neon-glow-green">
              wwsmobile
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-emerald-300/90 max-w-xs">
              Ecosistema inteligente conectado a msncorreodigital y sistemobile
            </p>
          </div>

          {/* Right Column: Login OR 2-Step Registration (Phone + @wwsmobile.ai) */}
          <div className="lg:col-span-7 rounded-2xl border border-emerald-500/30 bg-[#0b1014]/95 p-5 sm:p-6 relative overflow-hidden shadow-xl">
            <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#a855f7_1px,transparent_1px)] [background-size:20px_20px]" />

            <div className="relative z-10 flex flex-col items-center text-center">
              {/* Meta AI Animated Logo */}
              <div className="w-16 h-16 rounded-full p-1 bg-gradient-to-tr from-emerald-400 via-sky-400 to-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.4)] mb-3">
                <img
                  src="/assets/aistudio/Meta_AI_888779107_1163346239589918_268526040965695762_n_20261202_064329_b36c59eb.gif"
                  alt="IA §ETA ★"
                  className="w-full h-full rounded-full object-cover bg-neutral-950"
                />
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {getGreeting()}
                {account.aiHandleConfirmed ? `, ${account.aiHandle}` : ''}
              </h2>

              <p className="text-xs sm:text-sm text-neutral-300 mt-1.5 max-w-md">
                {!account.isLoggedIn
                  ? 'Inicia sesión con tu cuenta registrada, número de celular o correo msncorreodigital.'
                  : isRegistrationComplete
                    ? 'Registro completado. Ya puedes ingresar a wwsmobile chat.'
                    : 'Completa únicamente estos 2 pasos para activar tu cuenta y acceder a wwsmobile chat.'}
              </p>

              {/* UNAUTHENTICATED: Login / Registration */}
              {!account.isLoggedIn ? (
                <div className="w-full mt-6 space-y-3.5 text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Option 1: Register at msncorreodigital */}
                    <a
                      href="https://msn-correodigital.ai.studio/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col justify-between gap-3 p-4 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/95 border border-emerald-500/35 hover:border-emerald-400 transition-all group shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                          <UserCheck className="w-5 h-5" />
                        </div>
                        <ExternalLink className="w-4 h-4 text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white group-hover:text-emerald-300 transition-colors">
                          Registrarse en msncorreodigital
                        </div>
                        <div className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                          Abre msn-correodigital.ai.studio para crear tu cuenta de correo
                        </div>
                      </div>
                    </a>

                    {/* Option 2: Already registered / Sign in */}
                    <button
                      type="button"
                      onClick={() => setShowLoginBar((prev) => !prev)}
                      aria-expanded={showLoginBar}
                      className={`flex flex-col justify-between gap-3 p-4 rounded-2xl border transition-all text-left group cursor-pointer shadow-md ${
                        showLoginBar
                          ? 'bg-purple-950/35 border-purple-400/70'
                          : 'bg-neutral-900/90 hover:bg-neutral-800/95 border-neutral-700/80 hover:border-purple-400/60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="w-10 h-10 rounded-xl bg-purple-950/70 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                          <KeyRound className="w-5 h-5" />
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 text-purple-300 shrink-0 transition-transform ${
                            showLoginBar ? 'rotate-90' : 'group-hover:translate-x-0.5'
                          }`}
                        />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white group-hover:text-purple-300 transition-colors">
                          Ya estoy registrado y tengo mi cuenta
                        </div>
                        <div className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                          Entra con tu correo msncorreodigital, celular o cuenta @wwsmobile.ai
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Login & Password Confirmation Bar */}
                  {showLoginBar && (
                    <div className="mt-3 p-4 rounded-2xl bg-neutral-950 border border-emerald-500/40 space-y-3.5 shadow-2xl">
                      {/* Switch between Returning Login and First-Time Password Registration */}
                      <div className="grid grid-cols-2 gap-1.5 bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-[11px] font-mono">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('returning');
                            setAuthError(null);
                          }}
                          className={`py-1.5 px-2 rounded-lg transition-colors cursor-pointer ${
                            authTab === 'returning'
                              ? 'bg-emerald-500 text-black font-bold'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          Entrar con cuenta / celular
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('first-time');
                            setAuthError(null);
                          }}
                          className={`py-1.5 px-2 rounded-lg transition-colors cursor-pointer ${
                            authTab === 'first-time'
                              ? 'bg-emerald-500 text-black font-bold'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          Primera vez (crear clave)
                        </button>
                      </div>

                      {authTab === 'returning' ? (
                        <form onSubmit={handleConfirmReturning} className="space-y-3">
                          <div className="text-xs font-mono text-emerald-400 font-semibold flex items-center gap-2">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Iniciar sesión con cuenta, celular o msncorreodigital</span>
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                              Cuenta @wwsmobile.ai, número de celular o correo msncorreodigital:
                            </label>
                            <div className="relative">
                              <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                              <input
                                type="text"
                                value={loginIdentifier}
                                onChange={(e) => setLoginIdentifier(e.target.value)}
                                placeholder="usuario@msncorreodigital.com, +52... o @wwsmobile.ai"
                                className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:border-emerald-500 focus:outline-none"
                                required
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                              Contraseña registrada:
                            </label>
                            <input
                              type="password"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              placeholder="Tu contraseña guardada"
                              className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:border-emerald-500 focus:outline-none"
                              required
                            />
                          </div>

                          {authError && (
                            <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/40 border border-rose-500/30 rounded-lg px-3 py-2">
                              <AlertCircle className="w-4 h-4 shrink-0" />
                              <span>{authError}</span>
                            </div>
                          )}

                          <button
                            type="submit"
                            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,255,102,0.35)] cursor-pointer"
                          >
                            Iniciar sesión
                          </button>
                        </form>
                      ) : (
                        <form onSubmit={handleConfirmFirstTime} className="space-y-3">
                          <div className="text-xs font-mono text-emerald-400 font-semibold flex items-center gap-2">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Registro msncorreodigital y Creación de Contraseña</span>
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                              Correo msncorreodigital:
                            </label>
                            <div className="relative">
                              <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                              <input
                                type="email"
                                value={emailInput}
                                onChange={(e) => setEmailInput(e.target.value)}
                                placeholder="usuario@msncorreodigital.com"
                                className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:border-emerald-500 focus:outline-none"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                                Nueva contraseña:
                              </label>
                              <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Mínimo 6 caracteres"
                                className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:border-emerald-500 focus:outline-none"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                                Confirmar contraseña:
                              </label>
                              <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Repite tu contraseña"
                                className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:border-emerald-500 focus:outline-none"
                                required
                              />
                            </div>
                          </div>

                          {authError && (
                            <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/40 border border-rose-500/30 rounded-lg px-3 py-2">
                              <AlertCircle className="w-4 h-4 shrink-0" />
                              <span>{authError}</span>
                            </div>
                          )}

                          <button
                            type="submit"
                            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,255,102,0.35)] cursor-pointer"
                          >
                            Confirmar contraseña y guardar
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* AUTHENTICATED ONBOARDING: ONLY Step 1 (Phone) + Step 2 (@wwsmobile.ai) + Bottom "wwsmobile chat" button once both done */
                <div className="w-full mt-5 space-y-4 text-left">
                  {/* Paso 1: Registro de Número de Teléfono */}
                  {!account.phoneVerified ? (
                    <form
                      onSubmit={handlePhoneSubmit}
                      className="p-4 rounded-2xl bg-amber-950/35 border border-amber-500/50 space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div className="text-xs text-amber-100">
                          <span className="font-bold block">
                            Paso 1 · Registro de número de celular
                          </span>
                          Confirma tu número de teléfono para habilitar tu acceso en wwsmobile.
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="tel"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          placeholder="+52 55 1234 5678"
                          className="flex-1 px-3 py-2 rounded-xl bg-neutral-950 border border-amber-500/40 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs cursor-pointer"
                        >
                          Confirmar
                        </button>
                      </div>
                      {phoneError && (
                        <div className="text-[11px] text-rose-400 font-mono">{phoneError}</div>
                      )}
                    </form>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <span className="text-neutral-300">Celular registrado: </span>
                          <span className="font-mono font-bold text-emerald-300">
                            {account.phoneNumber}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-400">Listo</span>
                    </div>
                  )}

                  {/* Paso 2: Nombre de cuenta personal @wwsmobile.ai */}
                  {!account.aiHandleConfirmed ? (
                    <form
                      onSubmit={handleAcceptAiHandle}
                      className="p-4 rounded-2xl bg-neutral-900/80 border border-emerald-500/35 space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div className="text-xs text-neutral-200">
                          <span className="font-bold text-white block">
                            Paso 2 · Cuenta personal sin número (@wwsmobile.ai)
                          </span>
                          Escribe el nombre de tu IA para activar tu cuenta.
                        </div>
                      </div>

                      <div className="flex items-stretch rounded-xl overflow-hidden border border-neutral-700 focus-within:border-emerald-500 bg-neutral-950">
                        <input
                          type="text"
                          value={handleInput}
                          onChange={(e) => setHandleInput(e.target.value)}
                          placeholder="nombre_cuenta"
                          className="flex-1 min-w-0 px-3 py-2.5 bg-transparent text-xs font-mono text-white placeholder-neutral-600 focus:outline-none"
                        />
                        <div className="px-3 py-2.5 bg-neutral-900 border-l border-neutral-800 text-xs font-mono font-semibold text-emerald-400 flex items-center shrink-0 select-none">
                          @wwsmobile.ai
                        </div>
                      </div>

                      <div
                        className={`p-2.5 rounded-xl border text-[11px] font-mono flex items-center gap-2 ${
                          handleValidation.status === 'error'
                            ? 'bg-rose-950/60 border-rose-500 text-rose-300'
                            : handleValidation.status === 'valid'
                            ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        {handleValidation.status === 'error' ? (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        ) : handleValidation.status === 'valid' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Shield className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        )}
                        <span>{handleValidation.message}</span>
                      </div>

                      <button
                        type="submit"
                        disabled={handleValidation.status !== 'valid'}
                        className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-neutral-800 disabled:text-neutral-500 text-black font-bold text-xs uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed"
                      >
                        Aceptar
                      </button>
                    </form>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <span className="text-neutral-300">Cuenta IA activa: </span>
                          <span className="font-mono font-bold text-emerald-300">
                            {account.aiHandle}@wwsmobile.ai
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-400">Listo</span>
                    </div>
                  )}

                  {/* Official "wwsmobile chat" Entry Button — appears right below phone & @wwsmobile.ai registration once BOTH are complete */}
                  {isRegistrationComplete && (
                    <button
                      type="button"
                      onClick={onEnterWwsmobileChat}
                      className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all shadow-[0_0_24px_rgba(0,255,102,0.45)] cursor-pointer"
                    >
                      <MessageSquare className="w-5 h-5" />
                      <span>wwsmobile chat</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MsncorreodigitalInboxPanelProps {
  account: MsndigitalAccount;
  onMarkInboxRead: (id: string) => void;
}

export const MsncorreodigitalInboxPanel: React.FC<MsncorreodigitalInboxPanelProps> = ({
  account,
  onMarkInboxRead,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'inbox' | 'history'>('overview');
  const unreadInbox = account.inbox.filter((m) => !m.read).length;

  return (
    <div className="w-full max-w-5xl mx-auto rounded-2xl border border-emerald-500/30 bg-neutral-950/85 backdrop-blur-xl p-5 sm:p-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-800 mb-4">
        <div className="flex items-center gap-3">
          <Inbox className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-white">
              Bandeja de Entrada e Historial msncorreodigital
            </h3>
            <p className="text-xs text-neutral-400">
              Mensajes del ecosistema sistemobile, confirmaciones y actividad de cuenta
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-xs font-mono">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeSubTab === 'overview'
                ? 'bg-emerald-950 text-emerald-300 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Todo
          </button>
          <button
            onClick={() => setActiveSubTab('inbox')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeSubTab === 'inbox'
                ? 'bg-emerald-950 text-emerald-300 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Bandeja ({unreadInbox > 0 ? `${unreadInbox} nuevos` : account.inbox.length})
          </button>
          <button
            onClick={() => setActiveSubTab('history')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeSubTab === 'history'
                ? 'bg-emerald-950 text-emerald-300 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Historial ({account.history.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(activeSubTab === 'overview' || activeSubTab === 'inbox') && (
          <div className="space-y-3">
            <div className="text-xs font-mono text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              <span>Bandeja de Entrada ({account.email || 'msncorreodigital'})</span>
            </div>
            {account.inbox.length === 0 ? (
              <div className="p-4 rounded-xl bg-neutral-900/50 border border-neutral-800 text-xs text-neutral-400">
                Tu bandeja de entrada está vacía.
              </div>
            ) : (
              account.inbox.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => onMarkInboxRead(msg.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    msg.read
                      ? 'bg-neutral-900/50 border-neutral-800'
                      : 'bg-emerald-950/30 border-emerald-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="font-semibold text-white">{msg.subject}</span>
                    <span className="text-[11px] font-mono text-neutral-400">
                      {msg.timestamp}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-emerald-400 mb-1.5">
                    De: {msg.from}
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">{msg.body}</p>
                </div>
              ))
            )}
          </div>
        )}

        {(activeSubTab === 'overview' || activeSubTab === 'history') && (
          <div className="space-y-3">
            <div className="text-xs font-mono text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              <span>Historial de la Cuenta</span>
            </div>
            {account.history.length === 0 ? (
              <div className="p-4 rounded-xl bg-neutral-900/50 border border-neutral-800 text-xs text-neutral-400">
                Sin registros de historial todavía.
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {account.history.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">{item.event}</div>
                      <div className="text-neutral-400 mt-0.5">{item.detail}</div>
                    </div>
                    <span className="text-[11px] font-mono text-neutral-500 shrink-0">
                      {item.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
