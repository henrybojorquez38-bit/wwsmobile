import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  MessageSquare,
  Search,
  Settings,
  Radio,
  Terminal,
  Menu,
  X,
  LogOut,
  User,
  Inbox,
  Phone,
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
import { MatrixBackground } from './components/matrix/MatrixBackground';
import {
  WwsmobilePortal,
  MsncorreodigitalInboxPanel,
} from './components/auth/WwsmobilePortal';
import { SetaEngine } from './components/seta/SetaEngine';
import { WhatsAppClient } from './components/whatsapp/WhatsAppClient';
import { ChromiumCodeSearch } from './components/chromium/ChromiumCodeSearch';
import { IntentStudio } from './components/intent/IntentStudio';
import { AccountSettings } from './components/settings/AccountSettings';
import { SistemobileNetwork } from './components/network/SistemobileNetwork';
import { FloatingAiGlobe } from './components/seta/FloatingAiGlobe';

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
  const [enteredChat, setEnteredChat] = useState<boolean>(() =>
    loadStored('wwsmobile_entered_chat', false)
  );

  const isOnboardingComplete =
    account.isLoggedIn && account.phoneVerified && account.aiHandleConfirmed;
  const isInsideApp = isOnboardingComplete && enteredChat;

  const [currentView, setCurrentView] = useState<AppView>(() => {
    if (typeof window !== 'undefined' && isSxRoute(window.location.pathname)) {
      return 'wwsmobile-sx';
    }
    const storedAcc = loadStored<MsndigitalAccount>('wwsmobile_account', DEFAULT_ACCOUNT);
    const storedEntered = loadStored<boolean>('wwsmobile_entered_chat', false);
    if (
      storedAcc.isLoggedIn &&
      storedAcc.phoneVerified &&
      storedAcc.aiHandleConfirmed &&
      storedEntered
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
  const [showFloatingGlobe, setShowFloatingGlobe] = useState(true);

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
    const onPopState = () => {
      if (isSxRoute(window.location.pathname)) {
        setCurrentView('wwsmobile-sx');
      } else if (isInsideApp) {
        setCurrentView('whatsapp');
      } else {
        setCurrentView('home');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [isInsideApp]);

  const navigateView = (view: AppView) => {
    setMenuOpen(false);
    setCurrentView(view);
    if (typeof window !== 'undefined') {
      const targetPath = view === 'wwsmobile-sx' ? '/sistemobile.ai.studio/sx' : '/';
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
          subject: 'Aviso: Confirma tu número de teléfono en wwsmobile',
          body: 'Confirma tu número de celular y configura tu nombre de cuenta @wwsmobile.ai para acceder a wwsmobile chat.',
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
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAccount((prev) => ({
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
    }));
  };

  const handleClaimAiHandle = (handle: string) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setClaimedHandles((prev) => (prev.includes(handle) ? prev : [...prev, handle]));
    setAccount((prev) => ({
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
    }));
    setShowFloatingGlobe(true);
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
        showHud={isInsideApp}
      />

      {/* Main App Container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Clean Minimal Top Bar with 3-Line Hamburger Menu — ONLY shown once inside wwsmobile chat */}
        {isInsideApp && (
          <header className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-emerald-500/20 bg-neutral-950/90 backdrop-blur-xl sticky top-0 z-40">
            {/* Left: Official wwsmobile chat brand */}
            <button
              type="button"
              onClick={() => navigateView('whatsapp')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden border border-emerald-400/70 bg-black shadow-[0_0_10px_rgba(0,255,102,0.35)] relative shrink-0">
                <img
                  src="/assets/aistudio/Meta_AI_AQMTzxeQECViD2Ogw1KeZsBB64k7Esym6HUzYsiLVniNb4UXIBs9JBm5W1Gsrjw9qeEDglOUvD08dQO035Hsf07c_20261210_071645_46318f64.jpg"
                  alt="wwsmobile chat"
                  className="w-[178%] h-[178%] max-w-none absolute left-1/2 -translate-x-1/2 top-[-18.5%] pointer-events-none select-none"
                />
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono block leading-none">
                  wwsmobile chat
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  {account.aiHandle}@wwsmobile.ai
                </span>
              </div>
            </button>

            {/* Right: 3-Lines Hamburger Menu Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Menú principal"
                aria-expanded={menuOpen}
                className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/40 text-emerald-300 transition-colors cursor-pointer flex items-center gap-2"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {/* Dropdown Menu inside the 3-Lines Button */}
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-emerald-500/40 bg-neutral-950/95 backdrop-blur-2xl shadow-2xl p-3 space-y-2 z-50">
                  {/* Profile Card */}
                  <div className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-1">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-mono font-bold text-emerald-300 truncate">
                          {account.aiHandle}@wwsmobile.ai
                        </div>
                        <div className="text-[11px] text-neutral-400 truncate">
                          {account.email}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-400 pt-1">
                      <Phone className="w-3 h-3 text-emerald-400" />
                      <span>{account.phoneNumber}</span>
                    </div>
                  </div>

                  {/* Navigation Actions */}
                  <div className="space-y-1 text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => navigateView('whatsapp')}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentView === 'whatsapp'
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'text-neutral-200 hover:bg-neutral-900'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>wwsmobile chat</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateView('wwsmobile-sx')}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentView === 'wwsmobile-sx'
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'text-emerald-300 hover:bg-neutral-900'
                      }`}
                    >
                      <Radio className="w-4 h-4" />
                      <span>wwsmobile-sx</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateView('seta')}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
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
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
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
                      onClick={() => navigateView('chromium')}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentView === 'chromium' || currentView === 'intent'
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'text-neutral-200 hover:bg-neutral-900'
                      }`}
                    >
                      <Search className="w-4 h-4" />
                      <span>Chromium</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateView('inbox')}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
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
                      onClick={() => navigateView('settings')}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                        currentView === 'settings'
                          ? 'bg-emerald-500 text-black font-bold'
                          : 'text-neutral-200 hover:bg-neutral-900'
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                      <span>Ajustes</span>
                    </button>
                  </div>

                  {/* Logout */}
                  <div className="pt-2 border-t border-neutral-800">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full px-3 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-950/80 border border-rose-500/40 text-rose-300 font-mono text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Cerrar sesión</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </header>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 flex flex-col items-center justify-center">
          {/* Public Second Page Route (/sistemobile.ai.studio/sx) */}
          {currentView === 'wwsmobile-sx' && (
            <SistemobileNetwork
              account={account}
              soul={soul}
              memory={memory}
              mode="wwsmobile-sx"
              onBackToWwsmobile={() =>
                navigateView(isInsideApp ? 'whatsapp' : 'home')
              }
            />
          )}

          {/* Login & 2-Step Registration Portal (NEVER shown once inside wwsmobile chat) */}
          {currentView !== 'wwsmobile-sx' && !isInsideApp && (
            <WwsmobilePortal
              account={account}
              claimedHandles={claimedHandles}
              hasSavedAccounts={registeredAccounts.length > 0 || Boolean(account.email)}
              onRegisterMsncorreodigital={handleRegisterMsncorreodigital}
              onLoginExisting={handleLoginExisting}
              onVerifyPhone={handleVerifyPhone}
              onClaimAiHandle={handleClaimAiHandle}
              onEnterWwsmobileChat={handleEnterWwsmobileChat}
            />
          )}

          {/* Inside App Views (Only accessible after onboarding & entering wwsmobile chat) */}
          {isInsideApp && (currentView === 'whatsapp' || currentView === 'home') && (
            <WhatsAppClient
              aiHandle={account.aiHandle}
              userPhone={account.phoneNumber}
              existingPhones={Array.from(
                new Set(
                  [account.phoneNumber, ...registeredAccounts.map((a) => a.phoneNumber)].filter(
                    Boolean
                  )
                )
              )}
              soul={soul}
              memory={memory}
              identity={identity}
              onOpenSetaStudio={handleAskSeta}
              sharedMessageFromSeta={sharedMessage}
              sharedMediaFromSeta={sharedMedia}
            />
          )}

          {isInsideApp && currentView === 'settings' && (
            <AccountSettings
              account={account}
              claimedHandles={claimedHandles}
              showFloatingGlobe={showFloatingGlobe}
              onToggleFloatingGlobe={setShowFloatingGlobe}
              onClaimAiHandle={handleClaimAiHandle}
              onVerifyPhone={handleVerifyPhone}
              onLogout={handleLogout}
              onOpenWhatsApp={() => navigateView('whatsapp')}
            />
          )}

          {isInsideApp && currentView === 'inbox' && (
            <MsncorreodigitalInboxPanel
              account={account}
              onMarkInboxRead={handleMarkInboxRead}
            />
          )}

          {isInsideApp && currentView === 'seta' && (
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

          {isInsideApp && currentView === 'sistemobile' && (
            <SistemobileNetwork
              account={account}
              soul={soul}
              memory={memory}
            />
          )}

          {isInsideApp && (currentView === 'chromium' || currentView === 'intent') && (
            <div className="w-full max-w-6xl mx-auto space-y-4">
              <div className="flex items-center gap-2 bg-neutral-950/85 border border-emerald-500/30 p-1.5 rounded-xl w-fit text-xs font-mono">
                <button
                  onClick={() => navigateView('chromium')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
                    currentView === 'chromium'
                      ? 'bg-emerald-500 text-black font-bold'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Chromium IntentHandler.java</span>
                </button>
                <button
                  onClick={() => navigateView('intent')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
                    currentView === 'intent'
                      ? 'bg-emerald-500 text-black font-bold'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Intent Studio Debugger</span>
                </button>
              </div>
              {currentView === 'chromium' ? (
                <ChromiumCodeSearch onAskSeta={handleAskSeta} />
              ) : (
                <IntentStudio onAskSeta={handleAskSeta} />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Bottom-Left Quick Button: wwsmobile-sx (Shown once inside wwsmobile chat) */}
      {isInsideApp && (
        <button
          type="button"
          onClick={() =>
            navigateView(currentView === 'wwsmobile-sx' ? 'whatsapp' : 'wwsmobile-sx')
          }
          className={`fixed bottom-5 left-5 z-40 px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(0,255,102,0.35)] cursor-pointer border ${
            currentView === 'wwsmobile-sx'
              ? 'bg-emerald-500 text-black border-emerald-300'
              : 'bg-neutral-950/95 hover:bg-neutral-900 text-emerald-300 border-emerald-500/60'
          }`}
          title="Ir a /sistemobile.ai.studio/sx (wwsmobile-sx)"
        >
          <Radio className="w-4 h-4" />
          <span>wwsmobile-sx</span>
        </button>
      )}

      {/* Draggable Floating AI Globe — active once inside wwsmobile chat */}
      {isInsideApp && showFloatingGlobe && (
        <FloatingAiGlobe
          aiHandle={account.aiHandle}
          soul={soul}
          memory={memory}
          identity={identity}
          onExpandStudio={() => navigateView('seta')}
          onAddMemory={(content) => handleAddMemory('Facts', content)}
        />
      )}
    </div>
  );
}
