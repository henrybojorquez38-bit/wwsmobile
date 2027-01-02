import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Send,
  Search,
  Plus,
  ExternalLink,
  MessageCircle,
  Trash2,
  CheckCheck,
  User,
  CircleDot,
  Users,
  Video,
  ShieldCheck,
} from 'lucide-react';
import {
  ExternalChannelMessage,
  InstavipDirectMessage,
  InstavipDirectThread,
} from './types';
import {
  buildExternalMessageUrl,
  loadWesxappExternalContacts,
} from './storage';
import { GreenCubeLogo } from '../sxcaner/WwsmobileSxcaner';

interface CubeMessage {
  id: string;
  sender: string;
  isMe: boolean;
  text: string;
  timestamp: string;
}

function loadCubeMessages(): CubeMessage[] {
  try {
    const raw = localStorage.getItem('wesxapp_cube_messages');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as CubeMessage[]).filter((m) => m.id !== 'cube-1');
  } catch {
    return [];
  }
}

interface MessagesViewProps {
  dmThreads: InstavipDirectThread[];
  dmMessages: InstavipDirectMessage[];
  externalMessages: ExternalChannelMessage[];
  initialSection?: 'external' | 'internal' | 'cube';
  defaultSenderName?: string;
  onCubeCountChange?: (count: number) => void;
  onCreateDmThread: (name: string, handle: string) => string;
  onSendDmMessage: (threadId: string, text: string) => void;
  onDeleteDmThread: (threadId: string) => void;
  onSendExternalMessage: (payload: {
    channel: 'whatsapp' | 'telegram';
    contactName: string;
    recipient: string;
    text: string;
  }) => ExternalChannelMessage;
  onMarkExternalOpened: (id: string) => void;
  onDeleteExternalMessage: (id: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  dmThreads,
  dmMessages,
  externalMessages,
  initialSection = 'external',
  defaultSenderName = 'Tú',
  onCubeCountChange,
  onCreateDmThread,
  onSendDmMessage,
  onDeleteDmThread,
  onSendExternalMessage,
  onMarkExternalOpened,
  onDeleteExternalMessage,
}) => {
  const [section, setSection] = useState<'external' | 'internal' | 'cube'>(initialSection);
  const [searchQuery, setSearchQuery] = useState('');
  const [cubeMessages, setCubeMessages] = useState<CubeMessage[]>(loadCubeMessages);
  const [cubeInput, setCubeInput] = useState('');
  const [cubeSubTab, setCubeSubTab] = useState<'chats' | 'estados' | 'comunidades' | 'llamadas'>('chats');
  const cubeEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    onCubeCountChange?.(cubeMessages.length);
  }, [cubeMessages.length, onCubeCountChange]);

  useEffect(() => {
    const syncCube = () => setCubeMessages(loadCubeMessages());
    window.addEventListener('wesxapp_cube_messages_updated', syncCube);
    return () => window.removeEventListener('wesxapp_cube_messages_updated', syncCube);
  }, []);

  useEffect(() => {
    if (section === 'cube' && cubeSubTab === 'chats') {
      cubeEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [cubeMessages, section, cubeSubTab]);

  const handleSendCubeMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = cubeInput.trim();
    if (!text) return;
    const nextMsg: CubeMessage = {
      id: `cm-${Date.now()}`,
      sender: defaultSenderName || 'Tú',
      isMe: true,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextList = [...cubeMessages, nextMsg];
    setCubeMessages(nextList);
    try {
      localStorage.setItem('wesxapp_cube_messages', JSON.stringify(nextList));
      window.dispatchEvent(new Event('wesxapp_cube_messages_updated'));
    } catch {}
    setCubeInput('');
  };

  // External WhatsApp / Telegram composer
  const [extChannel, setExtChannel] = useState<'whatsapp' | 'telegram'>('whatsapp');
  const [extContactName, setExtContactName] = useState('');
  const [extRecipient, setExtRecipient] = useState('');
  const [extText, setExtText] = useState('');
  const [lastSavedExt, setLastSavedExt] = useState<ExternalChannelMessage | null>(null);

  // Internal Instavip DM state
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(
    dmThreads[0]?.id || null
  );
  const [newThreadName, setNewThreadName] = useState('');
  const [newThreadHandle, setNewThreadHandle] = useState('');
  const [dmInput, setDmInput] = useState('');

  const realContacts = useMemo(() => loadWesxappExternalContacts(), []);
  const q = searchQuery.trim().toLowerCase();

  const filteredExternal = externalMessages.filter((m) => {
    if (!q) return true;
    return (
      m.contactName.toLowerCase().includes(q) ||
      m.recipient.toLowerCase().includes(q) ||
      m.text.toLowerCase().includes(q) ||
      m.channel.toLowerCase().includes(q)
    );
  });

  const handleSaveExternal = (e: React.FormEvent) => {
    e.preventDefault();
    const text = extText.trim();
    const recipient = extRecipient.trim();
    if (!text || !recipient) return;
    const saved = onSendExternalMessage({
      channel: extChannel,
      contactName: extContactName.trim() || recipient,
      recipient,
      text,
    });
    setLastSavedExt(saved);
    setExtText('');
  };

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadName.trim() && !newThreadHandle.trim()) return;
    const id = onCreateDmThread(
      newThreadName.trim() || newThreadHandle.trim(),
      newThreadHandle.trim().replace(/^@+/, '') || 'contacto'
    );
    setSelectedThreadId(id);
    setNewThreadName('');
    setNewThreadHandle('');
  };

  const handleSendDm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThreadId || !dmInput.trim()) return;
    onSendDmMessage(selectedThreadId, dmInput.trim());
    setDmInput('');
  };

  const activeThreadMessages = selectedThreadId
    ? dmMessages.filter((m) => m.threadId === selectedThreadId)
    : [];

  return (
    <div className="space-y-5 pb-10">
      {/* Mode Switcher: Externo / Directo / Cubo verde (todo en una sola página) */}
      <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-black/55 border border-white/15 text-[11px] sm:text-xs font-mono">
        <button
          type="button"
          onClick={() => setSection('external')}
          className={`py-2.5 px-2 rounded-xl font-bold cursor-pointer transition-all truncate ${
            section === 'external'
              ? 'bg-gradient-to-r from-emerald-500 to-sky-500 text-black'
              : 'text-neutral-300 hover:text-white'
          }`}
        >
          wex / LDtel ({externalMessages.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('internal')}
          className={`py-2.5 px-2 rounded-xl font-bold cursor-pointer transition-all truncate ${
            section === 'internal'
              ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white'
              : 'text-neutral-300 hover:text-white'
          }`}
        >
          Directos ({dmThreads.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('cube')}
          className={`py-2.5 px-2 rounded-xl font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 truncate ${
            section === 'cube'
              ? 'bg-[#00ff66] text-black shadow-[0_0_12px_rgba(0,255,102,0.4)]'
              : 'text-emerald-300 hover:text-white'
          }`}
        >
          <GreenCubeLogo className="w-3.5 h-3.5 shrink-0" glow={false} />
          <span className="truncate">Cubo ({cubeMessages.length})</span>
        </button>
      </div>

      {/* ================= EXTERNAL WHATSAPP / TELEGRAM ================= */}
      {section === 'external' && (
        <div className="space-y-4">
          {/* Composer */}
          <form
            onSubmit={handleSaveExternal}
            className="rounded-3xl border border-white/15 bg-black/55 backdrop-blur-xl p-5 space-y-3.5"
          >
            <div>
              <h3 className="text-sm font-extrabold font-mono text-white">
                Enviar y grabar mensaje a contacto de WhatsApp / Telegram
              </h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Primero se guarda en el historial real de nuestra app (sin respuestas inventadas). Luego puedes abrir el enlace real <code className="text-emerald-300">wa.me</code> o <code className="text-sky-300">t.me</code>.
              </p>
            </div>

            {/* Quick pick from real Wesxapp/LDtel contacts */}
            {realContacts.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {realContacts.slice(0, 8).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setExtChannel(c.channel);
                      setExtContactName(c.name);
                      setExtRecipient(c.recipient);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono border cursor-pointer ${
                      c.channel === 'whatsapp'
                        ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200 hover:bg-emerald-900'
                        : 'bg-sky-950/60 border-sky-400/40 text-sky-200 hover:bg-sky-900'
                    }`}
                  >
                    {c.channel === 'whatsapp' ? 'WA' : 'TG'} · {c.name}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setExtChannel('whatsapp')}
                  className={`flex-1 py-2 rounded-xl font-mono font-bold border cursor-pointer ${
                    extChannel === 'whatsapp'
                      ? 'bg-emerald-500 text-black border-emerald-300'
                      : 'bg-black/60 text-neutral-300 border-white/15'
                  }`}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setExtChannel('telegram')}
                  className={`flex-1 py-2 rounded-xl font-mono font-bold border cursor-pointer ${
                    extChannel === 'telegram'
                      ? 'bg-sky-400 text-black border-sky-200'
                      : 'bg-black/60 text-neutral-300 border-white/15'
                  }`}
                >
                  Telegram
                </button>
              </div>

              <input
                type="text"
                value={extContactName}
                onChange={(e) => setExtContactName(e.target.value)}
                placeholder="Nombre del contacto"
                className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white placeholder-neutral-500 focus:outline-none focus:border-pink-400"
              />

              <input
                type="text"
                value={extRecipient}
                onChange={(e) => setExtRecipient(e.target.value)}
                placeholder={extChannel === 'whatsapp' ? 'Teléfono (+52...)' : '@usuario_telegram'}
                className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-pink-400"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={extText}
                onChange={(e) => setExtText(e.target.value)}
                placeholder="Escribe tu mensaje para guardarlo en la app..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-pink-400"
              />
              <button
                type="submit"
                disabled={!extText.trim() || !extRecipient.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 disabled:opacity-40 text-black font-extrabold text-xs font-mono flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Guardar mensaje</span>
              </button>
            </div>

            {lastSavedExt && (
              <div className="p-3 rounded-2xl bg-emerald-950/50 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-emerald-200 flex items-center gap-1.5">
                  <CheckCheck className="w-4 h-4" />
                  <span>
                    Guardado para <strong>{lastSavedExt.contactName}</strong> ({lastSavedExt.channel})
                  </span>
                </span>
                <a
                  href={buildExternalMessageUrl(
                    lastSavedExt.channel,
                    lastSavedExt.recipient,
                    lastSavedExt.text
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onMarkExternalOpened(lastSavedExt.id)}
                  className={`px-3 py-1.5 rounded-xl font-mono font-bold text-[11px] flex items-center gap-1.5 ${
                    lastSavedExt.channel === 'whatsapp'
                      ? 'bg-emerald-500 text-black'
                      : 'bg-sky-400 text-black'
                  }`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>
                    Enviar también en {lastSavedExt.channel === 'whatsapp' ? 'wa.me' : 't.me'}
                  </span>
                </a>
              </div>
            )}
          </form>

          {/* Search & Persistent History */}
          <div className="rounded-3xl border border-white/15 bg-black/50 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-200">
                Historial guardado en la app ({filteredExternal.length})
              </h4>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar contacto o mensaje..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-black/60 border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            {filteredExternal.length === 0 ? (
              <p className="text-xs font-mono text-neutral-400 py-6 text-center">
                Aún no tienes mensajes guardados hacia WhatsApp o Telegram.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {filteredExternal.map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-2xl bg-black/50 border border-white/15 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                            m.channel === 'whatsapp'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                          }`}
                        >
                          {m.channel === 'whatsapp' ? 'WhatsApp' : 'Telegram'}
                        </span>
                        <strong className="text-white">{m.contactName}</strong>
                        <span className="font-mono text-[11px] text-neutral-400">{m.recipient}</span>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-400">
                        {m.timestamp} · {m.status === 'enlace_abierto' ? 'Enlace abierto' : 'Guardado'}
                      </span>
                    </div>

                    <p className="text-neutral-200 whitespace-pre-wrap">{m.text}</p>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                      <a
                        href={buildExternalMessageUrl(m.channel, m.recipient, m.text)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onMarkExternalOpened(m.id)}
                        className="text-[11px] font-mono text-sky-300 hover:underline flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Abrir en {m.channel === 'whatsapp' ? 'wa.me' : 't.me'}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onDeleteExternalMessage(m.id)}
                        className="text-neutral-500 hover:text-rose-300 cursor-pointer"
                        title="Eliminar del historial"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= INTERNAL INSTAVIP DMS ================= */}
      {section === 'internal' && (
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 min-h-[420px]">
          <div className="rounded-3xl border border-white/15 bg-black/55 p-4 space-y-3">
            <form onSubmit={handleCreateThread} className="space-y-2 text-xs">
              <div className="font-mono font-bold text-neutral-200">Nueva conversación</div>
              <input
                type="text"
                value={newThreadName}
                onChange={(e) => setNewThreadName(e.target.value)}
                placeholder="Nombre"
                className="w-full px-3 py-1.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-pink-400"
              />
              <input
                type="text"
                value={newThreadHandle}
                onChange={(e) => setNewThreadHandle(e.target.value)}
                placeholder="@usuario"
                className="w-full px-3 py-1.5 rounded-xl bg-black/60 border border-white/15 font-mono text-white focus:outline-none focus:border-pink-400"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-gradient-to-r from-pink-500 to-orange-500 text-white font-bold font-mono flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar hilo</span>
              </button>
            </form>

            <div className="space-y-1.5 pt-2 border-t border-white/10">
              {dmThreads.length === 0 ? (
                <p className="text-[11px] font-mono text-neutral-500 text-center py-4">
                  Aún no hay chats directos.
                </p>
              ) : (
                dmThreads.map((t) => (
                  <div
                    key={t.id}
                    className={`p-2.5 rounded-xl flex items-center justify-between gap-2 cursor-pointer border ${
                      selectedThreadId === t.id
                        ? 'bg-pink-500/20 border-pink-400/50 text-white'
                        : 'bg-black/40 border-white/10 text-neutral-300 hover:text-white'
                    }`}
                    onClick={() => setSelectedThreadId(t.id)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <User className="w-4 h-4 shrink-0 text-pink-300" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{t.name}</div>
                        <div className="text-[10px] font-mono text-neutral-400 truncate">
                          @{t.handle}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDmThread(t.id);
                        if (selectedThreadId === t.id) setSelectedThreadId(null);
                      }}
                      className="text-neutral-500 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/15 bg-black/55 flex flex-col overflow-hidden">
            {!selectedThreadId ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
                <MessageCircle className="w-8 h-8 text-neutral-600" />
                <p className="text-xs font-mono text-neutral-400">
                  Crea o selecciona una conversación local. Sin respuestas automáticas simuladas.
                </p>
              </div>
            ) : (
              <>
                <div className="flex-1 p-4 overflow-y-auto space-y-2.5">
                  {activeThreadMessages.length === 0 ? (
                    <p className="text-xs font-mono text-neutral-500 text-center py-8">
                      Escribe el primer mensaje en este hilo.
                    </p>
                  ) : (
                    activeThreadMessages.map((msg) => (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[82%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs space-y-1">
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                          <div className="text-[10px] font-mono text-white/75 text-right">
                            {msg.timestamp} · Guardado local
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleSendDm}
                  className="p-3 border-t border-white/10 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={dmInput}
                    onChange={(e) => setDmInput(e.target.value)}
                    placeholder="Escribe un mensaje directo..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white focus:outline-none focus:border-pink-400"
                  />
                  <button
                    type="submit"
                    disabled={!dmInput.trim()}
                    className="px-4 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 disabled:opacity-40 text-white font-bold text-xs cursor-pointer"
                  >
                    Enviar
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
      {/* ================= CUBO VERDE INTEGRADO EN INSTAVIP / WEXIGRAM ================= */}
      {section === 'cube' && (
        <div className="rounded-3xl border border-[#00ff66]/40 bg-black/55 backdrop-blur-xl overflow-hidden flex flex-col min-h-[420px]">
          <div className="px-4 py-3 border-b border-emerald-500/25 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-black/60 border border-[#00ff66]/65 flex items-center justify-center">
                <GreenCubeLogo className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-extrabold font-mono text-white">
                  Chat del cubo · Integrado
                </div>
                <div className="text-[10px] font-mono text-emerald-300/85">
                  Guardado local junto a tu entorno de wexigram
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/75 border border-[#00ff66]/45 text-[10px] font-mono text-[#00ff66]">
              <ShieldCheck className="w-3 h-3" />
              <span>Local</span>
            </span>
          </div>

          <div className="px-3 pt-3 grid grid-cols-4 gap-1.5 text-[11px] font-mono">
            {[
              { id: 'chats' as const, label: 'Chats', icon: MessageCircle },
              { id: 'estados' as const, label: 'Estados', icon: CircleDot },
              { id: 'comunidades' as const, label: 'Grupos', icon: Users },
              { id: 'llamadas' as const, label: 'Llamadas', icon: Video },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = cubeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCubeSubTab(tab.id)}
                  className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 cursor-pointer border transition-all ${
                    active
                      ? 'bg-[#00ff66] text-black font-bold border-emerald-200'
                      : 'bg-black/45 text-neutral-300 border-emerald-500/20 hover:border-[#00ff66]/50 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {cubeSubTab === 'chats' && (
            <>
              <div className="flex-1 p-4 overflow-y-auto space-y-2.5 max-h-[360px]">
                {cubeMessages.length === 0 ? (
                  <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center space-y-2 py-8">
                    <GreenCubeLogo className="w-8 h-8" />
                    <div className="text-xs font-bold font-mono text-white">
                      Sin mensajes en el cubo
                    </div>
                    <p className="text-[11px] text-neutral-400 max-w-xs">
                      Escribe un mensaje abajo para guardarlo aquí mismo dentro de wexigram.
                    </p>
                  </div>
                ) : (
                  cubeMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs border ${
                          msg.isMe
                            ? 'bg-[#064e3b]/85 text-white border-[#00ff66]/50 rounded-tr-sm'
                            : 'bg-black/65 text-neutral-100 border-emerald-500/30 rounded-tl-sm'
                        }`}
                      >
                        {!msg.isMe && (
                          <div className="text-[10px] font-mono font-bold text-[#00ff66] mb-0.5">
                            {msg.sender}
                          </div>
                        )}
                        <div className="whitespace-pre-wrap">{msg.text}</div>
                        <div className="flex items-center justify-end gap-1 mt-1 text-[10px] font-mono text-neutral-300">
                          <span>{msg.timestamp}</span>
                          {msg.isMe && <CheckCheck className="w-3 h-3 text-[#00ff66]" />}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={cubeEndRef} />
              </div>

              <form
                onSubmit={handleSendCubeMessage}
                className="p-3 border-t border-emerald-500/20 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={cubeInput}
                  onChange={(e) => setCubeInput(e.target.value)}
                  placeholder="Escribe un mensaje en el cubo verde..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-black/60 border border-[#00ff66]/40 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#00ff66]"
                />
                <button
                  type="submit"
                  disabled={!cubeInput.trim()}
                  className="px-4 py-2 rounded-xl bg-[#00ff66] hover:bg-emerald-400 disabled:opacity-40 text-black font-bold font-mono text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enviar</span>
                </button>
              </form>
            </>
          )}

          {cubeSubTab === 'estados' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-2">
              <CircleDot className="w-8 h-8 text-[#00ff66]" />
              <div className="text-xs font-bold font-mono text-white">Sin estados publicados</div>
              <p className="text-[11px] text-neutral-400 max-w-xs">
                Aún no hay estados guardados en el cubo verde.
              </p>
            </div>
          )}

          {cubeSubTab === 'comunidades' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-2">
              <Users className="w-8 h-8 text-[#00ff66]" />
              <div className="text-xs font-bold font-mono text-white">Sin comunidades creadas</div>
              <p className="text-[11px] text-neutral-400 max-w-xs">
                Aún no hay comunidades guardadas en el cubo verde.
              </p>
            </div>
          )}

          {cubeSubTab === 'llamadas' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-2">
              <Video className="w-8 h-8 text-[#00ff66]" />
              <div className="text-xs font-bold font-mono text-white">Sin llamadas registradas</div>
              <p className="text-[11px] text-neutral-400 max-w-xs">
                Usa tus contactos desde wex / LDtel para iniciar una conversación.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
