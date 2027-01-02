import React, { useState, useRef } from 'react';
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
  ChevronDown,
  ChevronUp,
  Radio,
  X,
  Send,
} from 'lucide-react';
import { MsndigitalAccount, AppView } from '../../types';
import { RESERVED_AI_HANDLES } from '../../data/aiBrainDefaults';
import { GreenCubeLogo } from '../sxcaner/WwsmobileSxcaner';
import { PWAInstallButton } from '../shared/PWAInstallButton';

const FourPointStar: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = 'w-4 h-4 text-white',
  style,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z" />
  </svg>
);

interface WwsmobilePortalProps {
  account: MsndigitalAccount;
  claimedHandles: string[];
  hasSavedAccounts: boolean;
  onRegisterMsncorreodigital: (email: string, password: string) => void;
  onLoginExisting: (identifier: string, password: string) => string | null;
  onVerifyPhone: (phone: string) => void;
  onClaimAiHandle: (handle: string) => void;
  onEnterWwsmobileChat: () => void;
  onNavigateView?: (view: AppView) => void;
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
  onNavigateView,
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

  // AI Greeting Collapse & Scanner Modal States
  const [isGreetingOpen, setIsGreetingOpen] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // Horizontal sliding globe state & pointer handlers
  const [globeSlideX, setGlobeSlideX] = useState(0);
  const [isDraggingGlobe, setIsDraggingGlobe] = useState(false);
  const globeDragRef = useRef<{ dragging: boolean; startX: number; origX: number; moved: boolean }>({
    dragging: false,
    startX: 0,
    origX: 0,
    moved: false,
  });

  const handleGlobePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    globeDragRef.current = {
      dragging: true,
      startX: e.clientX,
      origX: globeSlideX,
      moved: false,
    };
    setIsDraggingGlobe(true);
  };

  const handleGlobePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!globeDragRef.current.dragging) return;
    const dx = e.clientX - globeDragRef.current.startX;
    if (Math.abs(dx) > 4) {
      globeDragRef.current.moved = true;
    }
    const newX = Math.min(Math.max(0, globeDragRef.current.origX + dx), 180);
    setGlobeSlideX(newX);
  };

  const handleGlobePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!globeDragRef.current.dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    globeDragRef.current.dragging = false;
    setIsDraggingGlobe(false);
    setIsScannerOpen(true);
  };

  const handleEnterChat = () => {
    // Al ir a chatear con la IA esté cerrado el mensaje de saludo
    setIsGreetingOpen(false);
    onEnterWwsmobileChat();
  };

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
    setEmailInput('');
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
    setPhoneInput('');
  };

  const handleAcceptAiHandle = (e: React.FormEvent) => {
    e.preventDefault();
    if (handleValidation.status !== 'valid') return;
    onClaimAiHandle(handleInput);
    setHandleInput('');
  };

  const isRegistrationComplete = account.phoneVerified && account.aiHandleConfirmed;
  const effectiveShowLoginBar = hasSavedAccounts ? true : showLoginBar;
  const effectiveAuthTab = hasSavedAccounts ? 'returning' : authTab;

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 font-sans">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/40 bg-neutral-950/85 backdrop-blur-2xl p-6 md:p-10 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Official Wesxapp / LDtel Cover Logo & Platform Brand */}
          <div className="lg:col-span-5 flex flex-col items-center text-center">
            <div className="relative w-56 h-64 sm:w-64 sm:h-72 rounded-3xl p-1.5 bg-gradient-to-tr from-emerald-500 via-green-300 to-teal-400 shadow-[0_0_40px_rgba(0,255,102,0.4)]">
              <div className="w-full h-full rounded-[20px] overflow-hidden bg-black/95 relative flex items-center justify-center p-2">
                <img
                  src="/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg"
                  alt="Wesxapp / LDtel Logo Oficial"
                  className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(0,255,102,0.3)] select-none pointer-events-none"
                />
              </div>
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-mono neon-glow-green">
              Wesxapp / LDtel
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-emerald-300/90 max-w-xs">
              Ecosistema inteligente con Entrada abierta, LDtel integrado y Chat del cubo
            </p>
            <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Entrada · LDtel · Chat del cubo</span>
            </span>

            <div className="mt-4 w-full max-w-xs">
              <PWAInstallButton variant="card" />
            </div>
          </div>

          {/* Right Column: Login OR 2-Step Registration (Phone + @wwsmobile.ai) */}
          <div className="lg:col-span-7 rounded-2xl border border-emerald-500/30 bg-[#0b1014]/95 p-5 sm:p-6 relative overflow-hidden shadow-xl">
            {/* Background Image 1 of AI hugging Android */}
            <div
              className="absolute inset-0 opacity-15 pointer-events-none bg-contain bg-center bg-no-repeat mix-blend-screen"
              style={{
                backgroundImage: `url('/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg')`,
                filter: 'contrast(1.2) drop-shadow(0 0 25px rgba(0, 255, 102, 0.35))',
              }}
            />
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#00ff66_1px,transparent_1px)] [background-size:20px_20px]" />

            {/* AI Greeting Open/Close Toggle Header Bar */}
            <div className="w-full flex items-center justify-between pb-2 mb-3 border-b border-emerald-500/20 relative z-20">
              <span className="text-[11px] font-mono text-emerald-400/90 flex items-center gap-1.5">
                <FourPointStar className="w-3 h-3 text-[#00ff66] animate-star-twinkle" />
                <span>IA Wesxapp / LDtel</span>
              </span>

              <button
                type="button"
                onClick={() => setIsGreetingOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-[11px] font-mono text-emerald-300 transition-colors cursor-pointer shadow-sm"
                title={isGreetingOpen ? 'Cerrar saludo de la IA' : 'Abrir saludo de la IA'}
              >
                <span>{isGreetingOpen ? 'Cerrar saludo' : 'Abrir saludo'}</span>
                {isGreetingOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {isGreetingOpen ? (
              <div className="relative z-10 flex flex-col items-center text-center">
                {/* Official AI Avatar */}
                <div className="w-16 h-16 rounded-full p-1 bg-gradient-to-tr from-emerald-400 via-teal-300 to-cyan-400 shadow-[0_0_20px_rgba(0,255,102,0.5)] mb-3">
                  <img
                    src="/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg"
                    alt="Avatar Oficial IA Wesxapp / LDtel"
                    className="w-full h-full rounded-full object-cover bg-neutral-950 p-0.5"
                  />
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {getGreeting()}
                  {account.aiHandleConfirmed ? `, ${account.aiHandle}` : ''}
                </h2>

                <p className="text-xs sm:text-sm text-neutral-300 mt-1.5 max-w-md">
                  {!account.isLoggedIn
                    ? hasSavedAccounts
                      ? 'Ya tienes tu cuenta guardada en este dispositivo. Inicia sesión para entrar.'
                      : 'Inicia sesión o crea tu cuenta por única vez en Wesxapp / LDtel.'
                    : isRegistrationComplete
                      ? 'Tus datos ya quedaron guardados y los formularios de registro se ocultaron. Entra directo a tu cuenta.'
                      : 'Completa únicamente los datos pendientes. Al guardarlos desaparecerán y no volverán a pedirse.'}
                </p>
              </div>
            ) : (
              <div className="relative z-10 w-full py-2.5 px-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between text-xs text-neutral-300 mb-2">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-emerald-300">Saludo de la IA cerrado</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsGreetingOpen(true)}
                  className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                >
                  <span>Abrir saludo</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>
            )}

              {/* UNAUTHENTICATED: First-time registration (only shown once before any account is saved) OR Returning Login */}
              {!account.isLoggedIn ? (
                <div className="w-full mt-6 space-y-3.5 text-left">
                  {!hasSavedAccounts && (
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
                        aria-expanded={effectiveShowLoginBar}
                        className={`flex flex-col justify-between gap-3 p-4 rounded-2xl border transition-all text-left group cursor-pointer shadow-md ${
                          effectiveShowLoginBar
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
                              effectiveShowLoginBar ? 'rotate-90' : 'group-hover:translate-x-0.5'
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
                  )}

                  {/* Login & Password Confirmation Bar */}
                  {effectiveShowLoginBar && (
                    <div className="mt-3 p-4 rounded-2xl bg-neutral-950 border border-emerald-500/40 space-y-3.5 shadow-2xl">
                      {/* Only show First-Time creation tab before an account exists on this device */}
                      {!hasSavedAccounts && (
                        <div className="grid grid-cols-2 gap-1.5 bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-[11px] font-mono">
                          <button
                            type="button"
                            onClick={() => {
                              setAuthTab('returning');
                              setAuthError(null);
                            }}
                            className={`py-1.5 px-2 rounded-lg transition-colors cursor-pointer ${
                              effectiveAuthTab === 'returning'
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
                              effectiveAuthTab === 'first-time'
                                ? 'bg-emerald-500 text-black font-bold'
                                : 'text-neutral-400 hover:text-white'
                            }`}
                          >
                            Primera vez (crear clave)
                          </button>
                        </div>
                      )}

                      {effectiveAuthTab === 'returning' ? (
                        <form onSubmit={handleConfirmReturning} className="space-y-3">
                          <div className="text-xs font-mono text-emerald-400 font-semibold flex items-center gap-2">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Iniciar sesión con tu cuenta guardada</span>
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
                /* AUTHENTICATED: Each setup form disappears forever once saved; once complete, only direct account access remains */
                <div className="w-full mt-5 space-y-4 text-left">
                  {/* Paso 1: Registro de Número de Teléfono (solo se muestra una vez) */}
                  {!account.phoneVerified && (
                    <form
                      onSubmit={handlePhoneSubmit}
                      className="p-4 rounded-2xl bg-amber-950/35 border border-amber-500/50 space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div className="text-xs text-amber-100">
                          <span className="font-bold block">
                            Registro de número de celular (única vez)
                          </span>
                          Confirma tu número de teléfono para guardarlo en tu cuenta.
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
                          Guardar
                        </button>
                      </div>
                      {phoneError && (
                        <div className="text-[11px] text-rose-400 font-mono">{phoneError}</div>
                      )}
                    </form>
                  )}

                  {/* Paso 2: Nombre de cuenta personal @wwsmobile.ai (solo se muestra una vez) */}
                  {!account.aiHandleConfirmed && (
                    <form
                      onSubmit={handleAcceptAiHandle}
                      className="p-4 rounded-2xl bg-neutral-900/80 border border-emerald-500/35 space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div className="text-xs text-neutral-200">
                          <span className="font-bold text-white block">
                            Cuenta personal sin número (@wwsmobile.ai) (única vez)
                          </span>
                          Escribe el nombre de tu IA para guardarlo de forma permanente en tu cuenta.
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
                        Guardar y entrar
                      </button>
                    </form>
                  )}

                  {/* Direct Account Access once all one-time registration data is saved */}
                  <div className="w-full space-y-3 pt-2">
                    {isRegistrationComplete && (
                      <div className="space-y-2.5">
                        <div className="p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 text-xs">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            <div>
                              <div className="font-semibold text-white">
                                Tu cuenta está guardada
                              </div>
                              <div className="text-[11px] font-mono text-emerald-300">
                                {account.aiHandle}@wwsmobile.ai
                              </div>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                            Activa
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleEnterChat}
                          className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all shadow-[0_0_24px_rgba(0,255,102,0.45)] cursor-pointer"
                        >
                          <MessageSquare className="w-5 h-5" />
                          <span>Entrar a tu cuenta (wex)</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        {onNavigateView && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => onNavigateView('chatld')}
                              className="py-2.5 px-3 rounded-xl bg-neutral-900/90 hover:bg-neutral-800 border border-emerald-500/35 text-xs font-mono text-emerald-300 flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5 -rotate-12" />
                              <span>LDtel</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigateView('wwsmobile-sx')}
                              className="py-2.5 px-3 rounded-xl bg-neutral-900/90 hover:bg-neutral-800 border border-emerald-500/35 text-xs font-mono text-emerald-300 flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <GreenCubeLogo className="w-3.5 h-3.5" glow={false} />
                              <span>Chat del cubo</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Horizontal Sliding Track with Globe (Outside the chat box at same height level) */}
                    <div className="relative w-full rounded-2xl bg-black/70 border border-emerald-500/40 p-2.5 overflow-hidden shadow-xl">
                      <div className="flex items-center justify-between px-2 mb-1.5 text-[11px] font-mono text-emerald-400">
                        <span className="flex items-center gap-1.5">
                          <FourPointStar className="w-3 h-3 text-[#00ff66] animate-star-twinkle" />
                          <span>Globo SXcaner interactivo</span>
                        </span>
                        <span className="text-[10px] text-neutral-400">Desliza en horizontal ⟷</span>
                      </div>

                      {/* Rail with glowing path */}
                      <div className="relative w-full h-14 rounded-xl bg-neutral-950/90 border border-neutral-800 flex items-center px-2 select-none overflow-hidden">
                        {/* Neon green laser track guide */}
                        <div className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#00ff66]/50 to-transparent" />

                        {/* Interactive Slidable Globe */}
                        <div
                          style={{
                            transform: `translateX(${globeSlideX}px)`,
                            transition: isDraggingGlobe ? 'none' : 'transform 0.25s ease-out',
                          }}
                          onPointerDown={handleGlobePointerDown}
                          onPointerMove={handleGlobePointerMove}
                          onPointerUp={handleGlobePointerUp}
                          className="touch-none relative z-10 flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-950 to-neutral-900 border-2 border-[#00ff66] shadow-[0_0_20px_rgba(0,255,102,0.65)] cursor-grab active:cursor-grabbing hover:scale-105 transition-transform"
                          title="Desliza en horizontal o toca para abrir el escáner de accesos"
                        >
                          <div className="w-8 h-8 rounded-full p-0.5 bg-gradient-to-tr from-[#00ff66] via-teal-300 to-white shadow-[0_0_12px_#00ff66]">
                            <img
                              src="/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg"
                              alt="Globo IA Wesxapp / LDtel"
                              className="w-full h-full rounded-full object-cover pointer-events-none"
                            />
                          </div>
                          <div className="flex flex-col text-left font-mono">
                            <span className="text-[11px] font-bold text-white flex items-center gap-1">
                              <span>SXcaner IA</span>
                              <FourPointStar className="w-2.5 h-2.5 text-[#00ff66]" />
                            </span>
                            <span className="text-[9px] text-emerald-300">Toca para escanear</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Recuadro Tipo Scanner Modal: White aura, 4-pointed stars, descending green line, neon green boxes */}
      {isScannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          {/* White Aura Glow Container */}
          <div className="relative w-full max-w-lg rounded-3xl p-[2px] bg-gradient-to-b from-white/80 via-emerald-400/50 to-white/80 aura-white-flow">
            {/* 4-Pointed Sparkle Stars on corners and edges */}
            <div className="absolute -top-3.5 -left-3.5 pointer-events-none">
              <FourPointStar className="w-7 h-7 text-white animate-star-twinkle" />
            </div>
            <div className="absolute -top-3.5 -right-3.5 pointer-events-none" style={{ animationDelay: '0.6s' }}>
              <FourPointStar className="w-7 h-7 text-white animate-star-twinkle" />
            </div>
            <div className="absolute -bottom-3.5 -left-3.5 pointer-events-none" style={{ animationDelay: '1.2s' }}>
              <FourPointStar className="w-7 h-7 text-white animate-star-twinkle" />
            </div>
            <div className="absolute -bottom-3.5 -right-3.5 pointer-events-none" style={{ animationDelay: '1.8s' }}>
              <FourPointStar className="w-7 h-7 text-white animate-star-twinkle" />
            </div>

            <div className="relative w-full rounded-3xl bg-[#060c08]/95 border border-emerald-500/50 p-6 sm:p-7 overflow-hidden text-neutral-100 shadow-2xl">
              {/* Descending Green Laser Scanline (bajando una línea verde) */}
              <div className="absolute left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-[#00ff66] to-transparent shadow-[0_0_20px_#00ff66,0_0_40px_#00ff66] animate-scanline pointer-events-none z-20" />

              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-emerald-500/30 mb-5 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-white via-emerald-400 to-[#00ff66] shadow-[0_0_20px_rgba(0,255,102,0.8)]">
                    <img
                      src="/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg"
                      alt="SXcaner Wesxapp / LDtel"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white font-mono tracking-wide neon-glow-green">
                        Accesos Wesxapp / LDtel
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-[#00ff66] text-[10px] font-mono border border-[#00ff66]/50">
                        ACTIVO
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300 flex items-center gap-1.5">
                      <FourPointStar className="w-3 h-3 text-white" />
                      <span>Navegación directa y ordenada</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsScannerOpen(false)}
                  className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-700 transition-colors cursor-pointer"
                  title="Cerrar escáner"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Action Buttons in Glowing Neon Green Boxes */}
              <div className="space-y-3 relative z-10">
                {/* Button 1: Chat de la entrada (Abierto) */}
                <button
                  type="button"
                  onClick={() => {
                    setIsScannerOpen(false);
                    if (onNavigateView) onNavigateView('whatsapp');
                  }}
                  className="w-full p-3.5 rounded-2xl bg-black/90 hover:bg-[#00ff66]/15 border-2 border-[#00ff66] text-white font-mono transition-all flex items-center justify-between shadow-[0_0_18px_rgba(0,255,102,0.45)] hover:shadow-[0_0_30px_rgba(0,255,102,0.85)] cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-950 border border-[#00ff66] flex items-center justify-center text-[#00ff66] group-hover:scale-110 transition-transform">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-bold text-white group-hover:text-[#00ff66] transition-colors flex items-center gap-2">
                        <span>Chat de la entrada</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-[#00ff66] border border-[#00ff66]/50">
                          ABIERTO
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-400 font-sans">
                        Chat general abierto para quien entra a Wesxapp / LDtel
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#00ff66] group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Button 2: ChaTLD (Telegram de SXcaner) */}
                <button
                  type="button"
                  onClick={() => {
                    setIsScannerOpen(false);
                    if (onNavigateView) onNavigateView('chatld');
                  }}
                  className="w-full p-3.5 rounded-2xl bg-black/90 hover:bg-[#00ff66]/15 border-2 border-[#00ff66] text-white font-mono transition-all flex items-center justify-between shadow-[0_0_18px_rgba(0,255,102,0.45)] hover:shadow-[0_0_30px_rgba(0,255,102,0.85)] cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-[#00ff66] flex items-center justify-center text-[#00ff66] group-hover:scale-110 transition-transform">
                      <Send className="w-4 h-4 -rotate-12" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-bold text-white group-hover:text-[#00ff66] transition-colors flex items-center gap-2">
                        <span>LDtel</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                          INTERNO
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-400 font-sans">
                        El Telegram de SXcaner integrado dentro de Wesxapp / LDtel
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#00ff66] group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Button 3: Chat del cubo (Desbloqueado) */}
                <button
                  type="button"
                  onClick={() => {
                    setIsScannerOpen(false);
                    if (onNavigateView) onNavigateView('wwsmobile-sx');
                  }}
                  className="w-full p-3.5 rounded-2xl bg-black/90 hover:bg-[#00ff66]/15 border-2 border-[#00ff66] text-white font-mono transition-all flex items-center justify-between shadow-[0_0_18px_rgba(0,255,102,0.4)] hover:shadow-[0_0_30px_rgba(0,255,102,0.8)] cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-teal-950 border border-[#00ff66]/70 flex items-center justify-center relative">
                      <GreenCubeLogo className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-bold text-white flex items-center gap-2">
                        <span>Chat del cubo</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-[#00ff66] border border-[#00ff66]/60">
                          ABIERTO
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-400 font-sans">
                        Chats, Estados, Comunidades y Llamadas
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#00ff66] group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Button 4: Ajustes */}
                <button
                  type="button"
                  onClick={() => {
                    setIsScannerOpen(false);
                    if (onNavigateView) onNavigateView('settings');
                  }}
                  className="w-full p-3.5 rounded-2xl bg-black/90 hover:bg-[#00ff66]/15 border-2 border-[#00ff66] text-white font-mono transition-all flex items-center justify-between shadow-[0_0_18px_rgba(0,255,102,0.45)] hover:shadow-[0_0_30px_rgba(0,255,102,0.85)] cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-[#00ff66] flex items-center justify-center text-[#00ff66] group-hover:scale-110 transition-transform">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-bold text-white group-hover:text-[#00ff66] transition-colors">
                        Ajustes y Cuenta
                      </div>
                      <div className="text-[11px] text-neutral-400 font-sans">
                        Cuenta @wwsmobile.ai, teléfono y módulo del cubo
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#00ff66] group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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
