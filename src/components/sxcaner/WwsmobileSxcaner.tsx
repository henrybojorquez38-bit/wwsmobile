import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  CircleDot,
  Users,
  Phone,
  Send,
  CheckCheck,
  Sparkles,
  Settings,
  Video,
  ShieldCheck,
  X,
  Trash2,
} from 'lucide-react';
import { MsndigitalAccount } from '../../types';

// Green Cube Logo SVG with 3D isometric facets and neon glow
export const GreenCubeLogo: React.FC<{ className?: string; glow?: boolean }> = ({
  className = 'w-6 h-6',
  glow = true,
}) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} ${glow ? 'filter drop-shadow-[0_0_12px_#00ff66]' : ''}`}
  >
    {/* Top Face */}
    <path
      d="M24 4L42 14.5L24 25L6 14.5L24 4Z"
      fill="#00ff66"
      fillOpacity="0.85"
      stroke="#55ff99"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Left Face */}
    <path
      d="M6 14.5L24 25V44L6 33.5V14.5Z"
      fill="#003d19"
      fillOpacity="0.9"
      stroke="#00ff66"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Right Face */}
    <path
      d="M24 25L42 14.5V33.5L24 44V25Z"
      fill="#008037"
      fillOpacity="0.9"
      stroke="#00ff66"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Internal cyber grid / isometric accents */}
    <path
      d="M24 14.5L33 19.8M24 14.5L15 19.8M24 14.5V4M15 19.8V39M33 19.8V39"
      stroke="#a3ffcc"
      strokeWidth="1.2"
      strokeOpacity="0.6"
    />
    {/* Center core glowing node */}
    <circle cx="24" cy="25" r="3" fill="#ffffff" />
  </svg>
);

interface WwsmobileSxcanerProps {
  account: MsndigitalAccount;
  onClose?: () => void;
  onOpenWhatsApp?: () => void;
  onOpenChaTLD?: () => void;
  onOpenSettings?: () => void;
}

export const CubeSettingsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onClearMessages?: () => void;
  onOpenGeneralSettings?: () => void;
  onOpenWhatsApp?: () => void;
  onOpenChaTLD?: () => void;
}> = ({
  isOpen,
  onClose,
  onClearMessages,
  onOpenGeneralSettings,
  onOpenWhatsApp,
  onOpenChaTLD,
}) => {
  const [cleared, setCleared] = useState(false);

  if (!isOpen) return null;

  const handleClear = () => {
    try {
      localStorage.setItem('wesxapp_cube_messages', JSON.stringify(INITIAL_CUBE_MESSAGES));
      window.dispatchEvent(new Event('wesxapp_cube_messages_updated'));
    } catch {}
    onClearMessages?.();
    setCleared(true);
    setTimeout(() => setCleared(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-orange-500/60 bg-gradient-to-b from-amber-950/95 via-neutral-950/98 to-red-950/90 shadow-[0_0_32px_rgba(234,88,12,0.4)] overflow-hidden">
        <div className="px-4 py-3 border-b border-orange-500/35 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-amber-400 via-orange-500 to-red-600 p-1.5 flex items-center justify-center shadow-[0_0_12px_rgba(234,88,12,0.5)]">
              <Settings className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold font-mono text-amber-200">
                Ajustes del cubo
              </h3>
              <p className="text-[10px] font-mono text-orange-200/75">
                Chat del cubo · Dorado rojizo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-black/45 hover:bg-red-950/80 border border-orange-500/40 text-amber-200 cursor-pointer"
            title="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-black/45 border border-orange-500/30 flex items-center justify-between gap-2">
            <div>
              <div className="text-amber-200 font-bold">Historial del cubo</div>
              <div className="text-[10px] text-orange-100/70">
                {cleared ? 'Mensajes reiniciados localmente' : 'Guardado local en este dispositivo'}
              </div>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 hover:brightness-110 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {onOpenWhatsApp && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWhatsApp();
                }}
                className="px-3 py-2 rounded-xl bg-black/45 hover:bg-orange-950/70 border border-orange-500/35 text-amber-200 cursor-pointer"
              >
                Ir a wex
              </button>
            )}
            {onOpenChaTLD && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenChaTLD();
                }}
                className="px-3 py-2 rounded-xl bg-black/45 hover:bg-orange-950/70 border border-orange-500/35 text-amber-200 cursor-pointer"
              >
                Ir a LDtel
              </button>
            )}
          </div>

          {onOpenGeneralSettings && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGeneralSettings();
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-950/90 via-orange-950/85 to-red-950/90 hover:from-amber-700/80 hover:via-orange-700/80 hover:to-red-700/80 border border-orange-500/55 text-amber-200 font-bold cursor-pointer transition-all"
            >
              Abrir ajustes generales de cuenta
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface CubeMessage {
  id: string;
  sender: string;
  isMe: boolean;
  text: string;
  timestamp: string;
}

const INITIAL_CUBE_MESSAGES: CubeMessage[] = [
  {
    id: 'cube-1',
    sender: 'Nodo Cubo Verde',
    isMe: false,
    text: 'El Chat del cubo está desbloqueado y activo. Usa las pestañas de Chats, Estados, Comunidades y Llamadas.',
    timestamp: 'Activo',
  },
];

type CubeTab = 'chats' | 'estados' | 'comunidades' | 'llamadas';

function loadCubeMessages(): CubeMessage[] {
  try {
    const raw = localStorage.getItem('wesxapp_cube_messages');
    return raw ? (JSON.parse(raw) as CubeMessage[]) : INITIAL_CUBE_MESSAGES;
  } catch {
    return INITIAL_CUBE_MESSAGES;
  }
}

export const WwsmobileSxcaner: React.FC<WwsmobileSxcanerProps> = ({
  account,
  onClose,
  onOpenWhatsApp,
  onOpenChaTLD,
  onOpenSettings,
}) => {
  const [activeTab, setActiveTab] = useState<CubeTab>('chats');
  const [messages, setMessages] = useState<CubeMessage[]>(loadCubeMessages);
  const [inputText, setInputText] = useState('');
  const [cubeSettingsOpen, setCubeSettingsOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('wesxapp_cube_messages', JSON.stringify(messages));
    } catch {
      // ignore quota errors
    }
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  useEffect(() => {
    const syncMessages = () => setMessages(loadCubeMessages());
    window.addEventListener('wesxapp_cube_messages_updated', syncMessages);
    return () => window.removeEventListener('wesxapp_cube_messages_updated', syncMessages);
  }, []);

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    const msg: CubeMessage = {
      id: `cm-${Date.now()}`,
      sender: account.aiHandleConfirmed ? account.aiHandle : 'Tú',
      isMe: true,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, msg]);
    setInputText('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col min-h-0 font-sans relative">
      {/* Header integrado al fondo */}
      <div className="px-2 sm:px-4 py-3 border-b border-emerald-500/20 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-black/45 border border-[#00ff66]/65 flex items-center justify-center p-1.5 shadow-[0_0_14px_rgba(0,255,102,0.35)]">
            <GreenCubeLogo className="w-6 h-6" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] font-mono tracking-wide">
                Chat del cubo
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/75 border border-[#00ff66]/70 text-[10px] font-mono font-bold text-[#00ff66]">
                <Sparkles className="w-3 h-3" />
                <span>DESBLOQUEADO</span>
              </span>
            </div>
            <p className="text-[11px] text-emerald-100/80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] font-mono">
              wwsmobile sxcaner · Chats · Estados · Comunidades · Llamadas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenWhatsApp && (
            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="px-2.5 py-1.5 rounded-xl bg-black/45 hover:bg-emerald-950/70 backdrop-blur-sm border border-emerald-500/45 text-emerald-300 text-[11px] font-mono cursor-pointer transition-colors"
            >
              wex
            </button>
          )}
          {onOpenChaTLD && (
            <button
              type="button"
              onClick={onOpenChaTLD}
              className="px-2.5 py-1.5 rounded-xl bg-sky-950/55 hover:bg-sky-900/75 backdrop-blur-sm border border-sky-400/45 text-sky-200 text-[11px] font-mono cursor-pointer transition-colors"
            >
              LDtel
            </button>
          )}
          <button
            type="button"
            onClick={() => setCubeSettingsOpen(true)}
            className="p-2 rounded-xl bg-gradient-to-r from-amber-950/85 via-orange-950/80 to-red-950/85 hover:from-amber-700/80 hover:via-orange-700/80 hover:to-red-700/80 border border-orange-500/55 hover:border-amber-300 text-amber-300 hover:text-white cursor-pointer transition-all shadow-[0_0_10px_rgba(217,119,6,0.28)]"
            title="Ajustes del cubo"
            aria-label="Ajustes del cubo"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 Tabs sobre el fondo */}
      <div className="px-2 sm:px-4 py-2.5 grid grid-cols-4 gap-1.5 shrink-0">
        {[
          { id: 'chats', label: 'Chats', icon: MessageSquare },
          { id: 'estados', label: 'Estados', icon: CircleDot },
          { id: 'comunidades', label: 'Comunidades', icon: Users },
          { id: 'llamadas', label: 'Llamadas', icon: Phone },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as CubeTab)}
              className={`py-2 px-2 rounded-xl text-[11px] font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer border backdrop-blur-sm ${
                active
                  ? 'bg-[#00ff66] text-black font-bold border-emerald-200 shadow-[0_0_12px_rgba(0,255,102,0.45)]'
                  : 'bg-black/35 text-neutral-200 border-emerald-500/25 hover:border-[#00ff66]/60 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content integrado directamente al fondo Matrix */}
      <div className="flex-1 flex flex-col min-h-0">
        {activeTab === 'chats' && (
          <>
            <div className="flex-1 px-2 sm:px-4 py-3 overflow-y-auto space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-3.5 text-xs leading-relaxed border backdrop-blur-md shadow-md ${
                      msg.isMe
                        ? 'bg-[#064e3b]/80 text-white border-[#00ff66]/50 rounded-tr-sm'
                        : 'bg-black/55 text-neutral-100 border-emerald-500/30 rounded-tl-sm'
                    }`}
                  >
                    {!msg.isMe && (
                      <div className="text-[10px] font-mono font-bold text-[#00ff66] mb-1">
                        {msg.sender}
                      </div>
                    )}
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] font-mono text-neutral-300">
                      <span>{msg.timestamp}</span>
                      {msg.isMe && <CheckCheck className="w-3.5 h-3.5 text-[#00ff66]" />}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="sticky bottom-0 z-10 px-2 sm:px-4 pb-3 pt-2 flex flex-col gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Escribe un mensaje en el Chat del cubo..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-black/55 backdrop-blur-md border border-[#00ff66]/45 text-xs text-white placeholder-emerald-100/55 focus:outline-none focus:border-[#00ff66]"
                />
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!inputText.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[#00ff66] hover:bg-emerald-400 disabled:opacity-40 text-black font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(0,255,102,0.35)]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </div>

              <div className="flex justify-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-emerald-500/35 text-[10px] font-mono text-emerald-200">
                  <ShieldCheck className="w-3 h-3 text-[#00ff66]" />
                  <span>Sala activa del cubo verde · Guardado local</span>
                </span>
              </div>
            </div>
          </>
        )}

        {activeTab === 'estados' && (
          <div className="flex-1 px-2 sm:px-4 py-4 overflow-y-auto space-y-3">
            <div className="p-4 rounded-2xl bg-black/45 backdrop-blur-md border border-[#00ff66]/35 flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-emerald-950/75 border-2 border-[#00ff66] flex items-center justify-center shrink-0">
                <GreenCubeLogo className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold text-white font-mono">SXcaner · Cubo Verde</div>
                <div className="text-[11px] text-emerald-300 mt-0.5">
                  Canal del cubo abierto y operativo dentro de Wesxapp / LDtel.
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'comunidades' && (
          <div className="flex-1 px-2 sm:px-4 py-4 overflow-y-auto space-y-3">
            {[
              { name: 'wwsmobile sxcaner · Core', desc: 'Comunidad principal del cubo verde' },
              { name: 'Sistemobile DC', desc: 'Espacio de módulos y organización interna' },
            ].map((comm) => (
              <div
                key={comm.name}
                className="p-4 rounded-2xl bg-black/45 backdrop-blur-md border border-emerald-500/30 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-950/75 border border-[#00ff66]/50 flex items-center justify-center text-[#00ff66]">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white font-mono">{comm.name}</div>
                    <div className="text-[11px] text-neutral-300">{comm.desc}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('chats')}
                  className="px-3 py-1.5 rounded-lg bg-[#00ff66]/15 hover:bg-[#00ff66] text-[#00ff66] hover:text-black border border-[#00ff66]/50 text-[11px] font-mono font-bold cursor-pointer transition-colors"
                >
                  Entrar
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'llamadas' && (
          <div className="flex-1 px-2 sm:px-4 py-6 overflow-y-auto flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-black/50 backdrop-blur-md border border-[#00ff66]/60 flex items-center justify-center text-[#00ff66]">
              <Video className="w-6 h-6" />
            </div>
            <div className="text-sm font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] font-mono">
              Llamadas del cubo
            </div>
            <p className="text-xs text-neutral-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] max-w-sm">
              Aún no hay llamadas registradas en el cubo verde. Usa tus contactos desde wex o LDtel
              para iniciar una conversación.
            </p>
          </div>
        )}
      </div>

      <CubeSettingsModal
        isOpen={cubeSettingsOpen}
        onClose={() => setCubeSettingsOpen(false)}
        onClearMessages={() => setMessages(INITIAL_CUBE_MESSAGES)}
        onOpenGeneralSettings={onOpenSettings || onClose}
        onOpenWhatsApp={onOpenWhatsApp}
        onOpenChaTLD={onOpenChaTLD}
      />
    </div>
  );
};
