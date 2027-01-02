import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  MessageSquare,
  Lock,
  Settings,
  Radio,
  Menu,
  X,
  LogOut,
  User,
  Inbox,
  Phone,
  Home,
  Zap,
  ChevronDown,
  Users,
  Instagram,
} from 'lucide-react';
import {
  AppView,
  IdentityConfig,
  MatrixSettings,
  MemoryEntry,
  MsndigitalAccount,
  SoulDirective,
} from './types';
import {
  DEFAULT_ACCOUNT,
  DEFAULT_IDENTITY,
  DEFAULT_MEMORY_ENTRIES,
  DEFAULT_SOUL_DIRECTIVES,
} from './data/aiBrainDefaults';
import { MatrixBackground, MatrixHudPanel } from './components/matrix/MatrixBackground';
import {
  WwsmobilePortal,
  MsncorreodigitalInboxPanel,
} from './components/auth/WwsmobilePortal';
import { SetaEngine } from './components/seta/SetaEngine';
import { WhatsAppClient } from './components/whatsapp/WhatsAppClient';
import { VaultView } from './components/vault/VaultView';
import { AccountSettings } from './components/settings/AccountSettings';
import { SistemobileNetwork } from './components/network/SistemobileNetwork';
import { FloatingAiGlobe } from './components/seta/FloatingAiGlobe';
import { ChaTLDView } from './components/chatld/ChaTLDView';
import { InstavipApp } from './components/instavip/InstavipApp';
import {
  WexSettingsPage,
  WexProfileSettings,
  DEFAULT_WEX_PROFILE,
} from './components/whatsapp/WexSettingsPage';
import { PWAInstallButton } from './components/shared/PWAInstallButton';
import { OfflineIndicator } from './components/shared/OfflineIndicator';

const ScanerMuseAiView = lazy(() => import('./components/gia/ScanerMuseAiView'));

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function isSxRoute(pathname: string) {
  return pathname.includes('/sistemobile.ai.studio/sx') || pathname.includes('/wwsmobile-sx');
}

function isChatLDRoute(pathname: string) {
  return pathname.includes('/chatld');
}

function normalizePhone(phone: string) {
  return phone.replace(/[^0-9]/g, '');
}

export default function App() {
  const [account, setAccount] = useState<MsndigitalAccount>(() =>
    loadStored('wwsmobile_account', DEFAULT_ACCOUNT)
  );
  const [registeredAccounts, setRegisteredAccounts] = useState<MsndigitalAccount[]>(() =>
    loadStored('wwsmobile_registered_accounts', [])
  );
  const [enteredChat, setEnteredChat] = useState<boolean>(() => {
    const storedAcc = loadStored<MsndigitalAccount>('wwsmobile_account', DEFAULT_ACCOUNT);
    if (
      storedAcc.isLoggedIn &&
      storedAcc.phoneVerified &&
      storedAcc.aiHandleConfirmed
    ) {
      return true;
    }
    return loadStored('wwsmobile_entered_chat', false);
  });

  const isOnboardingComplete =
    account.isLoggedIn && account.phoneVerified && account.aiHandleConfirmed;
  const isInsideApp = isOnboardingComplete && enteredChat;

  const [currentView, setCurrentView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      if (isSxRoute(window.location.pathname)) {
        return 'whatsapp';
      }
      if (isChatLDRoute(window.location.pathname)) {
        return 'chatld';
      }
    }
    const storedAcc = loadStored<MsndigitalAccount>('wwsmobile_account', DEFAULT_ACCOUNT);
    if (
      storedAcc.isLoggedIn &&
      storedAcc.phoneVerified &&
      storedAcc.aiHandleConfirmed
    ) {
      return 'whatsapp';
    }
    return 'home';
  });

  const [menuOpen, setMenuOpen] = useState(false);

  const [matrixSettings, setMatrixSettings] = useState<MatrixSettings>({
    speed: 1.0,
    density: 1.0,
    glow: 'vivid',
    color: 'neon-green',
    showCircuits: true,
    paused: false,
  });

  const [claimedHandles, setClaimedHandles] = useState<string[]>(() =>
    loadStored('wwsmobile_claimed_handles', [])
  );
  const [showFloatingGlobe, setShowFloatingGlobe] = useState(false);
  const [matrixHudOpen, setMatrixHudOpen] = useState(false);
  const [showMatrixHudButton, setShowMatrixHudButton] = useState(false);
  const [wexFilter, setWexFilter] = useState<'all' | 'groups'>('all');
  const [wexigramTab, setWexigramTab] = useState<'chats' | 'social'>(() =>
    typeof window !== 'undefined' && isSxRoute(window.location.pathname) ? 'social' : 'chats'
  );
  const [instavipInitialTab, setInstavipInitialTab] = useState<'feed' | 'messages'>(() =>
    typeof window !== 'undefined' && isSxRoute(window.location.pathname) ? 'messages' : 'feed'
  );
  const [instavipMessageSection, setInstavipMessageSection] = useState<'external' | 'internal' | 'cube'>(() =>
    typeof window !== 'undefined' && isSxRoute(window.location.pathname) ? 'cube' : 'external'
  );
  const [wexTargetContactId, setWexTargetContactId] = useState<string | null>(null);
  const [ldtelTargetChannelId, setLdtelTargetChannelId] = useState<string | null>(null);
  const [ldtelSearchFromWex, setLdtelSearchFromWex] = useState<string>('');
  const matrixHudContainerRef = useRef<HTMLDivElement>(null);

  // Profile avatar with gallery change support
  const [profileAvatar, setProfileAvatar] = useState<string>(() => {
    try {
      return (
        localStorage.getItem('wesxapp_profile_avatar') ||
        '/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg'
      );
    } catch {
      return '/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg';
    }
  });
  const [wexSettingsOpen, setWexSettingsOpen] = useState(false);
  const [wexProfile, setWexProfile] = useState<WexProfileSettings>(() =>
    loadStored('wesxapp_wex_profile', DEFAULT_WEX_PROFILE)
  );
  const [isGalleryActive, setIsGalleryActive] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handlePickAvatarFromGallery = () => {
    setIsGalleryActive(true);
    avatarInputRef.current?.click();
  };

  const handleAvatarFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setProfileAvatar(reader.result);
          try {
            localStorage.setItem('wesxapp_profile_avatar', reader.result);
          } catch {}
        }
        setTimeout(() => setIsGalleryActive(false), 2000);
      };
      reader.readAsDataURL(file);
    } else {
      setIsGalleryActive(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        matrixHudContainerRef.current &&
        !matrixHudContainerRef.current.contains(e.target as Node)
      ) {
        setMatrixHudOpen(false);
      }
    };
    if (matrixHudOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [matrixHudOpen]);

  const handleTouchBrand = () => {
    setShowMatrixHudButton(true);
    setMatrixHudOpen((prev) => !prev);
  };

  const [soul, setSoul] = useState<SoulDirective[]>(() =>
    loadStored('wwsmobile_soul', DEFAULT_SOUL_DIRECTIVES)
  );
  const [memory, setMemory] = useState<MemoryEntry[]>(() =>
    loadStored('wwsmobile_memory', DEFAULT_MEMORY_ENTRIES)
  );
  const [identity, setIdentity] = useState<IdentityConfig>(() =>
    loadStored('wwsmobile_identity', DEFAULT_IDENTITY)
  );

  const [sharedMessage, setSharedMessage] = useState<string | null>(null);
  const [sharedMedia, setSharedMedia] = useState<string | null>(null);
  const [setaPrompt, setSetaPrompt] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('wwsmobile_account', JSON.stringify(account));
    if (account.isLoggedIn && account.email) {
      setRegisteredAccounts((prev) => {
        const idx = prev.findIndex(
          (a) => a.email.toLowerCase() === account.email.toLowerCase()
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...account, isLoggedIn: false };
          return updated;
        }
        return [...prev, { ...account, isLoggedIn: false }];
      });
    }
  }, [account]);

  useEffect(() => {
    localStorage.setItem(
      'wwsmobile_registered_accounts',
      JSON.stringify(registeredAccounts)
    );
  }, [registeredAccounts]);

  useEffect(() => {
    localStorage.setItem('wwsmobile_entered_chat', JSON.stringify(enteredChat));
  }, [enteredChat]);

  useEffect(() => {
    localStorage.setItem('wwsmobile_claimed_handles', JSON.stringify(claimedHandles));
  }, [claimedHandles]);

  useEffect(() => {
    localStorage.setItem('wwsmobile_soul', JSON.stringify(soul));
  }, [soul]);

  useEffect(() => {
    localStorage.setItem('wwsmobile_memory', JSON.stringify(memory));
  }, [memory]);

  useEffect(() => {
    localStorage.setItem('wwsmobile_identity', JSON.stringify(identity));
  }, [identity]);

  useEffect(() => {
    localStorage.setItem('wesxapp_wex_profile', JSON.stringify(wexProfile));
  }, [wexProfile]);

  useEffect(() => {
    const onPopState = () => {
      if (isSxRoute(window.location.pathname)) {
        setWexigramTab('social');
        setInstavipInitialTab('messages');
        setInstavipMessageSection('cube');
        setCurrentView('whatsapp');
      } else if (isChatLDRoute(window.location.pathname)) {
        setCurrentView('chatld');
      } else if (isInsideApp) {
        setCurrentView('whatsapp');
      } else {
        setCurrentView('home');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [isInsideApp]);

  const openCubeInWexigram = () => {
    setMenuOpen(false);
    setWexFilter('all');
    setWexigramTab('social');
    setInstavipInitialTab('messages');
    setInstavipMessageSection('cube');
    setCurrentView('whatsapp');
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
  };

  const navigateView = (view: AppView) => {
    setMenuOpen(false);
    if (view === 'wwsmobile-sx') {
      openCubeInWexigram();
      return;
    }
    setCurrentView(view);
    if (typeof window !== 'undefined') {
      const targetPath = view === 'chatld' ? '/chatld' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
  };

  const handleUpdateMatrixSettings = (newSettings: Partial<MatrixSettings>) => {
    setMatrixSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // First-time registration with msncorreodigital email + password
  const handleRegisterMsncorreodigital = (email: string, password: string) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const todayStr = new Date().toLocaleDateString();

    const existing = registeredAccounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase()
    );

    if (existing) {
      const restored: MsndigitalAccount = {
        ...existing,
        password,
        isLoggedIn: true,
      };
      setAccount(restored);
      if (restored.phoneVerified && restored.aiHandleConfirmed) {
        setEnteredChat(true);
        navigateView('whatsapp');
      } else {
        setEnteredChat(false);
        navigateView('home');
      }
      return;
    }

    const fresh: MsndigitalAccount = {
      ...DEFAULT_ACCOUNT,
      email,
      password,
      isLoggedIn: true,
      isNewToWwsmobile: true,
      createdAt: todayStr,
      inbox: [
        {
          id: `inbox-phone-${Date.now()}`,
          from: 'sistema@wwsmobile.ai',
          subject: 'Aviso: Confirma tu número de teléfono en Wesxapp / LDtel',
          body: 'Confirma tu número de celular y configura tu nombre de cuenta @wwsmobile.ai para acceder al Chat de la entrada.',
          timestamp: nowStr,
          read: false,
          type: 'security',
        },
        {
          id: `inbox-welcome-${Date.now()}`,
          from: 'ecosistema@sistemobile.ai.studio',
          subject: '¡Felicidades por formar parte de nuestro ecosistema de sistemobile!',
          body: `Tu cuenta msncorreodigital (${email}) y tu contraseña han quedado guardadas en el ecosistema sistemobile.`,
          timestamp: nowStr,
          read: false,
          type: 'welcome',
        },
      ],
      history: [
        {
          id: `hist-pw-${Date.now()}`,
          event: 'Contraseña creada y confirmada',
          detail: `Guardada en tu cuenta msncorreodigital (${email})`,
          timestamp: `${todayStr} · ${nowStr}`,
        },
      ],
    };

    setAccount(fresh);
    setEnteredChat(false);
    navigateView('home');
  };

  // Returning user login with email, phone number, OR @wwsmobile.ai handle + password
  const handleLoginExisting = (identifier: string, password: string): string | null => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPhone = normalizePhone(identifier);
    const cleanHandle = cleanId.replace(/^@/, '').replace(/@wwsmobile\.ai$/, '');

    const candidates: MsndigitalAccount[] = [
      ...registeredAccounts,
      ...(account.email ? [account] : []),
    ];

    const match = candidates.find((acc) => {
      const emailMatch = acc.email && acc.email.toLowerCase() === cleanId;
      const phoneMatch =
        cleanPhone.length >= 8 &&
        acc.phoneNumber &&
        normalizePhone(acc.phoneNumber) === cleanPhone;
      const handleMatch =
        cleanHandle.length >= 4 &&
        acc.aiHandle &&
        acc.aiHandle.toLowerCase() === cleanHandle;
      return emailMatch || phoneMatch || handleMatch;
    });

    if (!match) {
      return 'No encontramos esa cuenta, celular o correo msncorreodigital registrado en este dispositivo. Usa "Primera vez (crear clave)" si es tu primer acceso.';
    }

    if (match.password && match.password !== password) {
      return 'Contraseña incorrecta. Ingresa la contraseña que registraste al entrar.';
    }

    const restored: MsndigitalAccount = {
      ...match,
      password: match.password || password,
      isLoggedIn: true,
    };
    setAccount(restored);

    if (restored.phoneVerified && restored.aiHandleConfirmed) {
      setEnteredChat(true);
      navigateView('whatsapp');
    } else {
      setEnteredChat(false);
      navigateView('home');
    }

    return null;
  };

  const handleVerifyPhone = (phone: string) => {
    if (account.phoneVerified && account.phoneNumber) return;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAccount((prev) => {
      if (prev.phoneVerified && prev.phoneNumber) return prev;
      return {
        ...prev,
        phoneNumber: phone,
        phoneVerified: true,
        isNewToWwsmobile: false,
        history: [
          {
            id: `hist-phone-${Date.now()}`,
            event: 'Teléfono confirmado en wwsmobile',
            detail: `Número verificado: ${phone}`,
            timestamp: nowStr,
          },
          ...prev.history,
        ],
      };
    });
    if (account.isLoggedIn && account.aiHandleConfirmed) {
      setEnteredChat(true);
      if (currentView === 'home') {
        navigateView('whatsapp');
      }
    }
  };

  const handleClaimAiHandle = (handle: string) => {
    if (account.aiHandleConfirmed && account.aiHandle) return;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setClaimedHandles((prev) => (prev.includes(handle) ? prev : [...prev, handle]));
    setAccount((prev) => {
      if (prev.aiHandleConfirmed && prev.aiHandle) return prev;
      return {
        ...prev,
        aiHandle: handle,
        aiHandleConfirmed: true,
        history: [
          {
            id: `hist-ai-${Date.now()}`,
            event: 'Cuenta IA sin número activada',
            detail: `Identificador asignado: ${handle}@wwsmobile.ai`,
            timestamp: nowStr,
          },
          ...prev.history,
        ],
      };
    });
    if (account.isLoggedIn && account.phoneVerified) {
      setEnteredChat(true);
      if (currentView === 'home') {
        navigateView('whatsapp');
      }
    }
  };

  const handleEnterWwsmobileChat = () => {
    setEnteredChat(true);
    navigateView('whatsapp');
  };

  const handleMarkInboxRead = (id: string) => {
    setAccount((prev) => ({
      ...prev,
      inbox: prev.inbox.map((m) => (m.id === id ? { ...m, read: true } : m)),
    }));
  };

  const handleLogout = () => {
    setMenuOpen(false);
    setEnteredChat(false);
    setAccount((prev) => ({ ...prev, isLoggedIn: false }));
    navigateView('home');
  };

  const handleAddMemory = (category: MemoryEntry['category'], content: string) => {
    const entry: MemoryEntry = {
      id: `mem-${Date.now()}`,
      category,
      content,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMemory((prev) => [entry, ...prev]);
  };

  const handleDeleteMemory = (id: string) => {
    setMemory((prev) => prev.filter((m) => m.id !== id));
  };

  const handleAddSoulDirective = (title: string, rule: string) => {
    setSoul((prev) => [...prev, { id: `soul-${Date.now()}`, title, rule }]);
  };

  const handleDeleteSoulDirective = (id: string) => {
    setSoul((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSendToWhatsApp = (text: string, mediaUrl?: string) => {
    setSharedMessage(text);
    setSharedMedia(mediaUrl || null);
    navigateView('whatsapp');
  };

  const handleAskSeta = (prompt?: string) => {
    setSetaPrompt(prompt || '');
    navigateView('seta');
  };

  const unreadCount = account.inbox.filter((m) => !m.read).length;

  return (
    <div className="min-h-screen bg-[#050b07] text-neutral-100 relative selection:bg-emerald-500 selection:text-black">
      {/* Dynamic Matrix Rain & Cyber Circuit Background */}
      <MatrixBackground
        settings={matrixSettings}
        onUpdateSettings={handleUpdateMatrixSettings}
        showHud={false}
      />

      {/* Main App Container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Clean Organized Top Bar with Primary Sections & 3-Line Menu */}
        <header className="px-4 md:px-6 py-3 border-b border-emerald-500/25 bg-neutral-950/90 backdrop-blur-xl sticky top-0 z-40">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            {/* Left: Cuadro grande (botón de Inicio/Entrada) + botón circular al lado para cambiar foto de galería + Matrix HUD */}
            <div className="relative shrink-0 flex items-center gap-2" ref={matrixHudContainerRef}>
              {/* Input oculto para seleccionar foto desde galería */}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileSelected}
                className="hidden"
              />

              {/* Cuadro un poco más grande: botón para ir a Inicio / Entrada */}
              <button
                type="button"
                onClick={() => navigateView('home')}
                className={`w-12 h-12 rounded-xl overflow-hidden border bg-black shadow-[0_0_12px_rgba(0,255,102,0.35)] relative shrink-0 cursor-pointer transition-all hover:scale-105 ${
                  currentView === 'home'
                    ? 'border-[#00ff66] shadow-[0_0_16px_#00ff66] ring-2 ring-[#00ff66]/40'
                    : 'border-emerald-400/70 hover:border-emerald-300'
                }`}
                title="Página de inicio / Entrada (crear cuenta e iniciar sesión)"
              >
                <img
                  src={profileAvatar}
                  alt="Wesxapp / LDtel Inicio"
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
                {wexProfile.statusEmoji && (
                  <span
                    className="absolute bottom-0 right-0 px-0.5 leading-none text-[11px] bg-black/80 rounded-tl-md border-t border-l border-[#00ff66]/50"
                    title={wexProfile.statusText || 'Estado activo'}
                  >
                    {wexProfile.statusEmoji}
                  </span>
                )}
              </button>

              {/* Botón de círculo al lado (no adentro) para cambiar foto desde galería (enciende verde neón) */}
              <button
                type="button"
                onClick={handlePickAvatarFromGallery}
                className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  isGalleryActive
                    ? 'bg-[#00ff66] border-[#55ff99] text-black shadow-[0_0_16px_#00ff66] scale-110'
                    : 'bg-neutral-900 border-emerald-500/50 text-emerald-400 hover:border-[#00ff66] hover:bg-neutral-800 hover:text-[#00ff66] shadow-[0_0_8px_rgba(0,255,102,0.25)]'
                }`}
                title="Cambiar foto de perfil desde galería (se encenderá verde neón)"
              >
                <div
                  className={`w-2 h-2 rounded-full transition-colors ${
                    isGalleryActive ? 'bg-black' : 'bg-[#00ff66]'
                  }`}
                />
              </button>

              {/* Brand Name Text: touching it reveals Matrix HUD button & opens dropdown downwards */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTouchBrand}
                  className="text-left cursor-pointer group flex flex-col justify-center"
                  title="Tocar Wesxapp / LDtel para abrir Matrix HUD"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm sm:text-base font-bold text-emerald-400 group-hover:text-emerald-300 font-mono leading-none tracking-tight transition-colors">
                      Wesxapp / LDtel
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-emerald-400/80 transition-transform duration-200 ${
                        matrixHudOpen ? 'rotate-180 text-emerald-300' : ''
                      }`}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                    {account.isLoggedIn && account.aiHandle
                      ? `${account.aiHandle}@wwsmobile.ai`
                      : 'Inicio · wex · LDtel · SXcaner'}
                  </span>
                </button>

                {/* Botón Matrix HUD con color verde neón */}
                {showMatrixHudButton && (
                  <button
                    type="button"
                    onClick={() => setMatrixHudOpen((prev) => !prev)}
                    className={`px-2.5 py-1 rounded-xl font-mono text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                      matrixHudOpen
                        ? 'bg-[#00ff66] text-black border-[#55ff99] shadow-[0_0_16px_rgba(0,255,102,0.6)]'
                        : 'bg-neutral-900/90 text-[#00ff66] border-[#00ff66]/70 hover:bg-neutral-800 hover:border-[#00ff66] shadow-[0_0_10px_rgba(0,255,102,0.35)]'
                    }`}
                    title="Matrix HUD verde neón (ajustes de fondo)"
                  >
                    <Zap
                      className={`w-3.5 h-3.5 ${
                        matrixHudOpen ? 'text-black fill-black' : 'text-[#00ff66] animate-pulse'
                      }`}
                    />
                    <span className="hidden xs:inline">Matrix HUD</span>
                  </button>
                )}
              </div>

              {/* Cuadro para abajo con todo lo que trae el botón sin cambiar nada */}
              {matrixHudOpen && (
                <div className="absolute top-full left-0 mt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <MatrixHudPanel
                    settings={matrixSettings}
                    onUpdateSettings={handleUpdateMatrixSettings}
                    onClose={() => setMatrixHudOpen(false)}
                  />
                </div>
              )}
            </div>

            {/* Center: Organized Primary Navigation Bar (sin botón de Entrada, con wex) */}
            <nav
              aria-label="Navegación principal"
              className="order-3 md:order-2 w-full md:w-auto flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0 scrollbar-thin"
            >
              {/* Barra unificada: Grupos + wexigram (con Chat del cubo integrado dentro) */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setWexigramTab('chats');
                    setWexFilter((prev) =>
                      currentView === 'whatsapp' && wexigramTab === 'chats' && prev === 'groups'
                        ? 'all'
                        : 'groups'
                    );
                    navigateView('whatsapp');
                  }}
                  className={`px-2.5 py-1.5 rounded-xl font-mono text-xs flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer border ${
                    currentView === 'whatsapp' && wexigramTab === 'chats' && wexFilter === 'groups'
                      ? 'bg-emerald-500 text-black font-bold border-emerald-300 shadow-[0_0_10px_rgba(0,255,102,0.3)]'
                      : 'bg-neutral-900/80 text-emerald-300 border-emerald-500/30 hover:border-emerald-400 hover:text-white'
                  }`}
                  title="Ver grupos en wexigram"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Grupos</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setWexFilter('all');
                    navigateView('whatsapp');
                  }}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer border ${
                    (currentView === 'whatsapp' && wexFilter === 'all') ||
                    currentView === 'instavip'
                      ? 'bg-gradient-to-r from-emerald-500 via-pink-500 to-violet-600 text-white font-extrabold border-pink-200 shadow-[0_0_16px_rgba(236,72,153,0.45)]'
                      : 'bg-gradient-to-r from-emerald-950/90 via-pink-950/80 to-purple-950/85 text-neutral-100 border-pink-500/45 hover:from-emerald-500 hover:via-pink-500 hover:to-violet-600 hover:text-white hover:border-pink-200 shadow-[0_0_10px_rgba(0,255,102,0.2)]'
                  }`}
                  title="Abrir wexigram (Chats, Cubo verde, Feed, Reels e Historias)"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                  <Instagram className="w-3.5 h-3.5 text-pink-200 shrink-0" />
                  <span>wexigram</span>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-bold tracking-wide ${
                      (currentView === 'whatsapp' && wexFilter === 'all') ||
                      currentView === 'instavip'
                        ? 'bg-black/25 text-white'
                        : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                    }`}
                  >
                    ABIERTO
                  </span>
                </button>
              </div>

              <span className="hidden sm:inline-block h-5 w-px bg-emerald-500/20 mx-0.5 shrink-0" />

              {/* GIA · Scaner Muse AI (Solaris GAMETA Core) */}
              <button
                type="button"
                onClick={() => navigateView('gia-muse')}
                className={`px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer border ${
                  currentView === 'gia-muse'
                    ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-black font-extrabold border-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.5)]'
                    : 'bg-[#120d06] text-amber-200 border-amber-500/45 hover:bg-gradient-to-r hover:from-amber-400 hover:via-orange-500 hover:to-amber-500 hover:text-black hover:border-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.22)]'
                }`}
                title="Abrir GIA · Scaner Muse AI - Solaris GAMETA Core"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>GIA · Scaner Muse AI</span>
              </button>

              {/* Ajustes */}
              <button
                type="button"
                onClick={() => navigateView('settings')}
                className={`px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
                  currentView === 'settings'
                    ? 'bg-emerald-500 text-black font-bold border-emerald-300 shadow-[0_0_12px_rgba(0,255,102,0.3)]'
                    : 'bg-neutral-900/80 text-neutral-200 border-emerald-500/20 hover:border-emerald-500/50 hover:text-emerald-300'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Ajustes</span>
              </button>
            </nav>

            {/* Right: Download App button (with custom logo) + 3-Lines Hamburger Menu Button */}
            <div className="relative order-2 md:order-3 shrink-0 flex items-center gap-2">
              <PWAInstallButton variant="header" />
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Más opciones"
                aria-expanded={menuOpen}
                className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/40 text-emerald-300 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-emerald-500/40 bg-neutral-950/95 backdrop-blur-2xl shadow-2xl p-3 space-y-2 z-50">
                  {account.isLoggedIn && (
                    <div className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-1">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-mono font-bold text-emerald-300 truncate">
                            {account.aiHandle ? `${account.aiHandle}@wwsmobile.ai` : 'Cuenta activa'}
                          </div>
                          <div className="text-[11px] text-neutral-400 truncate">
                            {account.email}
                          </div>
                        </div>
                      </div>
                      {account.phoneNumber && (
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-400 pt-1">
                          <Phone className="w-3 h-3 text-emerald-400" />
                          <span>{account.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-1 text-xs font-mono">
                    <div className="px-2.5 pt-1 pb-0.5 text-[10px] uppercase tracking-wider text-neutral-500">
                      Módulos internos
                    </div>

                    <button
                      type="button"
                      onClick={() => navigateView('seta')}
                      className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentView === 'seta'
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'text-neutral-200 hover:bg-neutral-900'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Studio §ETA ★</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateView('sistemobile')}
                      className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentView === 'sistemobile'
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'text-neutral-200 hover:bg-neutral-900'
                      }`}
                    >
                      <Radio className="w-4 h-4" />
                      <span>Sistemobile</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateView('inbox')}
                      className={`w-full px-3 py-2 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        currentView === 'inbox'
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'text-neutral-200 hover:bg-neutral-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Inbox className="w-4 h-4" />
                        <span>Bandeja msncorreodigital</span>
                      </span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-black text-[10px] font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateView('chromium')}
                      className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentView === 'chromium' || currentView === 'intent'
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'text-neutral-200 hover:bg-neutral-900'
                      }`}
                    >
                      <Lock className="w-4 h-4" />
                      <span>Bóveda</span>
                    </button>
                  </div>

                  {account.isLoggedIn && (
                    <div className="pt-2 border-t border-neutral-800">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-950/80 border border-rose-500/40 text-rose-300 font-mono text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Cerrar sesión</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main
          className={
            currentView === 'whatsapp' || currentView === 'instavip'
              ? 'flex-1 flex flex-col w-full min-h-0 px-2 sm:px-4 pt-2 pb-0'
              : 'flex-1 p-4 md:p-6 flex flex-col items-center justify-center'
          }
        >
          {/* Entrada / Login & 2-Step Registration Portal */}
          {currentView === 'home' && (
            <WwsmobilePortal
              account={account}
              claimedHandles={claimedHandles}
              hasSavedAccounts={registeredAccounts.length > 0 || Boolean(account.email)}
              onRegisterMsncorreodigital={handleRegisterMsncorreodigital}
              onLoginExisting={handleLoginExisting}
              onVerifyPhone={handleVerifyPhone}
              onClaimAiHandle={handleClaimAiHandle}
              onEnterWwsmobileChat={handleEnterWwsmobileChat}
              onNavigateView={navigateView}
            />
          )}

          {/* wexigram (Fusión de wex Chats + Instavip Feed/Reels/Historias) */}
          {(currentView === 'whatsapp' || currentView === 'instavip') && (() => {
            const activeWexigramTab =
              currentView === 'instavip' ? 'social' : wexigramTab;
            return (
              <div className="flex-1 flex flex-col w-full min-h-0 gap-2">
                {/* Unified Wexigram Switcher Bar */}
                <div className="w-full max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-neutral-950/90 border border-emerald-500/25 backdrop-blur-xl shadow-lg">
                  <div className="flex items-center gap-2 font-mono text-xs font-extrabold tracking-tight">
                    <span className="bg-gradient-to-r from-emerald-300 via-pink-300 to-amber-300 bg-clip-text text-transparent">
                      wexigram
                    </span>
                    <span className="hidden sm:inline text-[10px] font-normal text-neutral-400">
                      Chats · Feed · Reels · Historias
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-black/70 p-1 rounded-xl border border-neutral-800">
                    <button
                      type="button"
                      onClick={() => {
                        setWexigramTab('chats');
                        if (currentView !== 'whatsapp') navigateView('whatsapp');
                      }}
                      className={`px-3 py-1 rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeWexigramTab === 'chats'
                          ? 'bg-emerald-500 text-black font-bold shadow-[0_0_10px_rgba(0,255,102,0.35)]'
                          : 'text-neutral-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chats · wex</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setWexigramTab('social');
                        if (currentView !== 'whatsapp') navigateView('whatsapp');
                      }}
                      className={`px-3 py-1 rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeWexigramTab === 'social'
                          ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 text-white font-bold shadow-[0_0_12px_rgba(236,72,153,0.4)]'
                          : 'text-neutral-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      <span>Feed · Reels</span>
                    </button>
                  </div>
                </div>

                {activeWexigramTab === 'chats' ? (
                  <WhatsAppClient
                    aiHandle={account.aiHandle}
                    userPhone={account.phoneNumber}
                    existingPhones={Array.from(
                      new Set(
                        [
                          account.phoneNumber,
                          ...registeredAccounts.map((a) => a.phoneNumber),
                        ].filter(Boolean)
                      )
                    )}
                    soul={soul}
                    memory={memory}
                    identity={identity}
                    onOpenSetaStudio={handleAskSeta}
                    sharedMessageFromSeta={sharedMessage}
                    sharedMediaFromSeta={sharedMedia}
                    externalFilter={wexFilter}
                    onOpenLDtelChannel={(channelId, query) => {
                      setLdtelTargetChannelId(channelId || null);
                      setLdtelSearchFromWex(query || '');
                      navigateView('chatld');
                    }}
                    initialContactId={wexTargetContactId}
                    onConsumeInitialContactId={() => setWexTargetContactId(null)}
                  />
                ) : (
                  <InstavipApp
                    embedded
                    initialTab={instavipInitialTab}
                    initialMessageSection={instavipMessageSection}
                    onBackToWesxapp={() => {
                      setWexigramTab('chats');
                      if (currentView !== 'whatsapp') navigateView('whatsapp');
                    }}
                    defaultAuthorName={wexProfile.displayName || account.aiHandle || ''}
                  />
                )}
              </div>
            );
          })()}

          {/* LDtel (Telegram de SXcaner integrado dentro de Wesxapp / LDtel) */}
          {currentView === 'chatld' && (
            <ChaTLDView
              account={account}
              onGoToEntryChat={() => navigateView('whatsapp')}
              initialChannelId={ldtelTargetChannelId}
              initialSearchQuery={ldtelSearchFromWex}
            />
          )}

          {currentView === 'settings' && (
            <AccountSettings
              account={account}
              claimedHandles={claimedHandles}
              showFloatingGlobe={showFloatingGlobe}
              onToggleFloatingGlobe={setShowFloatingGlobe}
              onClaimAiHandle={handleClaimAiHandle}
              onVerifyPhone={handleVerifyPhone}
              onLogout={handleLogout}
              onOpenWhatsApp={() => navigateView('whatsapp')}
              onOpenSxcaner={openCubeInWexigram}
              onOpenWexSettings={() => setWexSettingsOpen(true)}
              onClose={() => navigateView('whatsapp')}
            />
          )}

          {/* GIA · Scaner Muse AI - Solaris GAMETA Core (aislado y con carga diferida) */}
          {currentView === 'gia-muse' && (
            <Suspense
              fallback={
                <div className="w-full max-w-4xl mx-auto rounded-2xl border border-amber-500/35 bg-[#090704]/95 p-8 text-center text-sm text-amber-200 shadow-[0_0_24px_rgba(245,158,11,0.15)]">
                  Cargando módulo GIA · Scaner Muse AI - Solaris GAMETA Core...
                </div>
              }
            >
              <ScanerMuseAiView
                onBack={() => navigateView('whatsapp')}
                userLabel={wexProfile.displayName || account.aiHandle || ''}
                onOpenWexContact={(contactId) => {
                  setWexigramTab('chats');
                  setWexFilter('all');
                  setWexTargetContactId(contactId);
                  navigateView('whatsapp');
                }}
                onOpenLDtelChannel={(channelId, query) => {
                  setLdtelTargetChannelId(channelId || null);
                  setLdtelSearchFromWex(query || '');
                  navigateView('chatld');
                }}
              />
            </Suspense>
          )}

          {currentView === 'inbox' && (
            <MsncorreodigitalInboxPanel
              account={account}
              onMarkInboxRead={handleMarkInboxRead}
            />
          )}

          {currentView === 'seta' && (
            <SetaEngine
              aiHandle={account.aiHandle}
              soul={soul}
              memory={memory}
              identity={identity}
              onAddMemory={handleAddMemory}
              onDeleteMemory={handleDeleteMemory}
              onAddSoulDirective={handleAddSoulDirective}
              onDeleteSoulDirective={handleDeleteSoulDirective}
              onUpdateIdentity={setIdentity}
              onSendToWhatsApp={handleSendToWhatsApp}
              initialPrompt={setaPrompt}
            />
          )}

          {currentView === 'sistemobile' && (
            <SistemobileNetwork
              account={account}
              soul={soul}
              memory={memory}
            />
          )}

          {(currentView === 'chromium' || currentView === 'intent') && (
            <VaultView
              account={account}
              wexPhone={wexProfile.phoneNumber}
              onAskSeta={handleAskSeta}
              onOpenLDtel={() => navigateView('chatld')}
              onOpenWhatsApp={() => navigateView('whatsapp')}
              initialSubTab={currentView === 'intent' ? 'intent' : 'sync'}
            />
          )}
        </main>
      </div>

      {/* Círculo de la IA en la página de inicio (y opt-in si se activa) */}
      {(currentView === 'home' || showFloatingGlobe) && (
        <FloatingAiGlobe
          aiHandle={account.aiHandle}
          soul={soul}
          memory={memory}
          identity={identity}
          onExpandStudio={() => navigateView('seta')}
          onAddMemory={(content) => handleAddMemory('Facts', content)}
          onOpenCubeChat={() => navigateView('wwsmobile-sx')}
        />
      )}

      {wexSettingsOpen && (
        <WexSettingsPage
          isOpen={wexSettingsOpen}
          onClose={() => setWexSettingsOpen(false)}
          account={account}
          profile={wexProfile}
          currentAvatarUrl={profileAvatar}
          onSaveProfile={(next) => {
            setWexProfile(next);
            if (next.photoUrl) {
              setProfileAvatar(next.photoUrl);
              try {
                localStorage.setItem('wesxapp_profile_avatar', next.photoUrl);
              } catch {}
            }
          }}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
