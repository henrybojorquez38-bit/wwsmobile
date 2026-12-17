import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  MoreVertical,
  MessageSquare,
  Phone,
  Video,
  Paperclip,
  Smile,
  Mic,
  Send,
  CheckCheck,
  Sparkles,
  Link2,
  CircleDot,
  Bot,
  ExternalLink,
  Volume2,
  ArrowLeft,
  Copy,
  Check,
  UserPlus,
} from 'lucide-react';
import { ChatContact, ChatMessage, IdentityConfig, MemoryEntry, SoulDirective } from '../../types';
import { INITIAL_CONTACTS, INITIAL_MESSAGES, INITIAL_STATUSES } from '../../data/mockData';
import { DirectChatModal } from './DirectChatModal';
import { StatusViewerModal } from './StatusViewerModal';
import { CallModal } from './CallModal';

interface WhatsAppClientProps {
  aiHandle?: string;
  userPhone?: string;
  existingPhones?: string[];
  soul?: SoulDirective[];
  memory?: MemoryEntry[];
  identity?: IdentityConfig;
  onOpenSetaStudio?: (prompt?: string) => void;
  sharedMessageFromSeta?: string | null;
  sharedMediaFromSeta?: string | null;
}

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const WhatsAppClient: React.FC<WhatsAppClientProps> = ({
  aiHandle,
  userPhone,
  existingPhones = [],
  soul,
  memory,
  identity,
  onOpenSetaStudio,
  sharedMessageFromSeta,
  sharedMediaFromSeta,
}) => {
  // Contacts state with custom user-added contacts loaded from localStorage
  const [contacts, setContacts] = useState<ChatContact[]>(() => {
    const savedCustom = loadStored<ChatContact[]>('wwsmobile_custom_contacts', []);
    const base = INITIAL_CONTACTS.map((c) =>
      c.isAi && aiHandle
        ? { ...c, name: `${aiHandle}@wwsmobile.ai`, about: 'Cuenta IA personal en wwsmobile' }
        : c
    );
    const baseIds = new Set(base.map((c) => c.id));
    const uniqueCustom = savedCustom.filter((c) => !baseIds.has(c.id));
    return [...base, ...uniqueCustom];
  });

  const [activeContactId, setActiveContactId] = useState<string>('seta-ai');
  const [showMobileChat, setShowMobileChat] = useState<boolean>(false);

  // Persistent messages state
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(() => {
    const stored = loadStored<Record<string, ChatMessage[]>>('wwsmobile_chat_messages', INITIAL_MESSAGES);
    return { ...INITIAL_MESSAGES, ...stored };
  });

  const [inputText, setInputText] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'groups'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedWaMe, setCopiedWaMe] = useState(false);

  // Modals
  const [isDirectChatOpen, setIsDirectChatOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [callState, setCallState] = useState<{ open: boolean; isVideo: boolean }>({
    open: false,
    isVideo: false,
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('wwsmobile_chat_messages', JSON.stringify(messages));
    } catch {}
  }, [messages]);

  // Save custom contacts to localStorage
  useEffect(() => {
    const initialIds = new Set(INITIAL_CONTACTS.map((c) => c.id));
    const customOnly = contacts.filter((c) => !initialIds.has(c.id));
    try {
      localStorage.setItem('wwsmobile_custom_contacts', JSON.stringify(customOnly));
    } catch {}
  }, [contacts]);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeContactId, messages]);

  const activeContact = contacts.find((c) => c.id === activeContactId) || contacts[0];
  const activeMessages = messages[activeContactId] || [];

  // If a message was shared from §ETA ★, append it
  useEffect(() => {
    if (sharedMessageFromSeta) {
      const newMsg: ChatMessage = {
        id: `shared-${Date.now()}`,
        senderId: 'me',
        text: sharedMessageFromSeta,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'read',
        imageUrl: sharedMediaFromSeta || undefined,
      };
      setMessages((prev) => ({
        ...prev,
        [activeContactId]: [...(prev[activeContactId] || []), newMsg],
      }));
      setShowMobileChat(true);
    }
  }, [sharedMessageFromSeta, sharedMediaFromSeta]);

  // Touch/click contact to enter chat
  const handleSelectContact = (contactId: string) => {
    setActiveContactId(contactId);
    setShowMobileChat(true);
    // Mark unread as 0
    setContacts((prev) =>
      prev.map((c) => (c.id === contactId ? { ...c, unreadCount: 0 } : c))
    );
  };

  // Add phone number contact and open chat immediately
  const handleAddContactAndOpenChat = (phone: string, name?: string, initialMsg?: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const id = `phone-${cleanPhone || Date.now()}`;
    const displayName = name?.trim() || `WhatsApp (${phone.trim()})`;

    const newContact: ChatContact = {
      id,
      name: displayName,
      avatar: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23065f46"/><text x="50" y="58" font-size="34" font-family="monospace" font-weight="bold" fill="%2334d399" text-anchor="middle">WA</text></svg>`,
      status: 'online',
      about: `Enlace wa.me/${cleanPhone}`,
      unreadCount: 0,
      phone: phone.trim(),
    };

    setContacts((prev) => [newContact, ...prev.filter((c) => c.id !== id)]);

    if (initialMsg?.trim()) {
      const firstMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        senderId: 'me',
        text: initialMsg.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'delivered',
      };
      setMessages((prev) => ({
        ...prev,
        [id]: [...(prev[id] || []), firstMsg],
      }));
    }

    setActiveContactId(id);
    setShowMobileChat(true);
    setIsDirectChatOpen(false);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userText = inputText;
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      senderId: 'me',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered',
    };

    setMessages((prev) => ({
      ...prev,
      [activeContactId]: [...(prev[activeContactId] || []), newMsg],
    }));
    setInputText('');

    if (activeContact.isAi) {
      try {
        const res = await fetch('/api/seta/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userText,
            tool: userText.toLowerCase().startsWith('/search') ? 'search' : 'general',
            useWebSearch: true,
            aiHandle,
            soul,
            memory,
            identity,
          }),
        });
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          senderId: 'seta-ai',
          text: res.ok && data.reply ? data.reply : `Aviso: ${data.error || 'No se pudo contactar al servidor inteligente.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'read',
        };
        setMessages((prev) => ({
          ...prev,
          [activeContactId]: [...(prev[activeContactId] || []), aiMsg],
        }));
      } catch {
        const errMsg: ChatMessage = {
          id: `ai-err-${Date.now()}`,
          senderId: 'seta-ai',
          text: 'No se pudo conectar con el servidor inteligente en este momento.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'read',
        };
        setMessages((prev) => ({
          ...prev,
          [activeContactId]: [...(prev[activeContactId] || []), errMsg],
        }));
      }
    }
  };

  const filteredContacts = contacts.filter((c) => {
    if (filter === 'unread' && (!c.unreadCount || c.unreadCount === 0)) return false;
    if (filter === 'groups' && !c.name.includes('🌐') && !c.name.includes('Core')) return false;
    if (searchQuery && !c.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const activeContactCleanPhone = activeContact.phone ? activeContact.phone.replace(/[^0-9]/g, '') : '';
  const activeContactWaMeUrl = activeContactCleanPhone ? `https://wa.me/${activeContactCleanPhone}` : '';

  const handleCopyContactWaMe = () => {
    if (!activeContactWaMeUrl) return;
    navigator.clipboard?.writeText(activeContactWaMeUrl);
    setCopiedWaMe(true);
    setTimeout(() => setCopiedWaMe(false), 2000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto h-[740px] max-h-[85vh] rounded-2xl overflow-hidden border border-emerald-500/30 bg-neutral-950/85 backdrop-blur-2xl shadow-2xl flex flex-col font-sans">
      {/* WhatsApp Main Interface */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Contacts & Controls (toggles visibility on mobile) */}
        <div
          className={`w-full md:w-80 lg:w-96 border-r border-neutral-800/80 bg-neutral-950/90 flex flex-col shrink-0 ${
            showMobileChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Top Bar with User Avatar & Actions */}
          <div className="p-3.5 bg-neutral-900/90 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-950 border border-emerald-500/50 flex items-center justify-center font-bold text-[10px] font-mono text-emerald-400">
                WWS
              </div>
              <span className="text-xs font-bold text-white tracking-wide font-mono">
                wwsmobile chat
              </span>
            </div>

            <div className="flex items-center gap-1 text-neutral-400">
              {/* Meta AI / §ETA ★ Quick Launch Button in Header */}
              <button
                type="button"
                onClick={() => onOpenSetaStudio && onOpenSetaStudio()}
                className="relative p-1.5 rounded-full hover:bg-neutral-800 text-emerald-400 hover:text-emerald-300 transition-colors group cursor-pointer"
                title="Abrir motor §ETA ★ (Meta AI)"
              >
                <div className="w-6 h-6 rounded-full p-0.5 bg-gradient-to-tr from-emerald-400 via-teal-300 to-purple-500 animate-spin" style={{ animationDuration: '6s' }}>
                  <img
                    src="/assets/aistudio/Meta_AI_888779107_1163346239589918_268526040965695762_n_20261202_064329_b36c59eb.gif"
                    alt="§ETA ★"
                    className="w-full h-full object-cover rounded-full bg-neutral-950"
                  />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsStatusOpen(true)}
                className="p-2 rounded-full hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                title="Ver Estados"
              >
                <CircleDot className="w-4 h-4 text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => setIsDirectChatOpen(true)}
                className="p-2 rounded-full hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                title="Agregar número / Chat wa.me"
              >
                <Link2 className="w-4 h-4 text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => handleSelectContact('seta-ai')}
                className="p-2 rounded-full hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                title="Chat con §ETA ★"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="p-3 border-b border-neutral-800/80">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar o empezar un chat..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-1.5 mt-2.5">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'unread', label: 'No leídos' },
                { id: 'groups', label: 'Grupos' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id as any)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                    filter === f.id
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/50 font-bold'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Direct Button: Add phone number to chat wa.me */}
          <div className="px-3 py-2 border-b border-neutral-800/80 bg-neutral-900/40">
            <button
              type="button"
              onClick={() => setIsDirectChatOpen(true)}
              className="w-full py-2 px-3 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/90 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 text-xs font-mono font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              title="Agregar número de teléfono para chatear directo en WhatsApp"
            >
              <Link2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>+ Agregar número / Chat wa.me</span>
            </button>
          </div>

          {/* Contact List */}
          <div className="flex-1 overflow-y-auto divide-y divide-neutral-900">
            {filteredContacts.map((contact) => {
              const isActive = contact.id === activeContactId;
              const contactMsgs = messages[contact.id] || [];
              const lastMsg = contactMsgs[contactMsgs.length - 1];

              return (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => handleSelectContact(contact.id)}
                  className={`w-full flex items-center gap-3 p-3 text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-neutral-900/95 border-l-4 border-emerald-400 shadow-sm'
                      : 'hover:bg-neutral-900/60'
                  }`}
                >
                  {/* Contact Avatar */}
                  <div className="relative w-11 h-11 shrink-0">
                    {contact.isAi ? (
                      <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-emerald-400 via-teal-300 to-purple-500 shadow-[0_0_10px_rgba(0,255,102,0.4)]">
                        <img
                          src={contact.avatar}
                          alt={contact.name}
                          className="w-full h-full rounded-full object-contain bg-neutral-950 p-0.5"
                        />
                      </div>
                    ) : (
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="w-11 h-11 rounded-full object-cover border border-neutral-700 bg-neutral-900"
                      />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-xs font-semibold text-white truncate">
                          {contact.name}
                        </span>
                        {contact.isAi && (
                          <span className="text-[10px] font-mono px-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 shrink-0">
                            IA
                          </span>
                        )}
                        {contact.phone && (
                          <span className="text-[10px] font-mono px-1 rounded bg-teal-950 text-teal-300 border border-teal-500/40 shrink-0">
                            wa.me
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-neutral-500 shrink-0 font-mono">
                        {lastMsg ? lastMsg.timestamp : 'Hoy'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-neutral-400 truncate">
                        {lastMsg ? lastMsg.text : contact.about}
                      </p>
                      {contact.unreadCount && contact.unreadCount > 0 ? (
                        <span className="ml-2 w-4 h-4 rounded-full bg-emerald-500 text-black text-[10px] font-bold flex items-center justify-center shrink-0">
                          {contact.unreadCount}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Panel: Active Chat View (toggles visibility on mobile) */}
        <div
          className={`flex-1 flex flex-col bg-[#0b1410] relative ${
            showMobileChat ? 'flex' : 'hidden md:flex'
          }`}
        >
          {/* Subtle Doodle / Matrix Cyber Texture in Chat Background */}
          <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#00ff66_1px,transparent_1px)] [background-size:24px_24px]" />

          {/* Active Chat Header */}
          <div className="relative z-10 px-4 py-3 bg-neutral-900/95 border-b border-neutral-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Back to Contact List on mobile screens */}
              <button
                type="button"
                onClick={() => setShowMobileChat(false)}
                className="md:hidden p-1.5 -ml-1 text-emerald-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                title="Volver a chats"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="text-xs font-mono">Chats</span>
              </button>

              <div className="relative w-10 h-10 shrink-0">
                {activeContact.isAi ? (
                  <div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-emerald-400 via-teal-300 to-purple-500 shadow-[0_0_12px_rgba(0,255,102,0.4)]">
                    <img
                      src={activeContact.avatar}
                      alt={activeContact.name}
                      className="w-full h-full rounded-full object-contain bg-neutral-950 p-0.5"
                    />
                  </div>
                ) : (
                  <img
                    src={activeContact.avatar}
                    alt={activeContact.name}
                    className="w-10 h-10 rounded-full object-cover border border-neutral-700 bg-neutral-900"
                  />
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-white flex items-center gap-1.5 truncate">
                  <span className="truncate">{activeContact.name}</span>
                  {activeContact.isAi && (
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                </h3>
                <span className="text-[11px] font-mono text-emerald-400 truncate block">
                  {activeContact.isAi
                    ? 'Motor §ETA ★ (Meta AI Core)'
                    : activeContact.phone
                    ? activeContact.phone
                    : activeContact.status}
                </span>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-1.5 text-neutral-400 shrink-0">
              {activeContact.phone && (
                <a
                  href={`https://wa.me/${activeContactCleanPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900 text-xs font-mono transition-colors"
                  title="Abrir en WhatsApp Web o App"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">wa.me</span>
                </a>
              )}

              {activeContact.isAi && onOpenSetaStudio && (
                <button
                  type="button"
                  onClick={() => onOpenSetaStudio()}
                  className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900 text-xs font-mono mr-1 transition-colors cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Studio</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setCallState({ open: true, isVideo: false })}
                className="p-2 rounded-full hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                title="Llamada de voz"
              >
                <Phone className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setCallState({ open: true, isVideo: true })}
                className="p-2 rounded-full hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                title="Videollamada"
              >
                <Video className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsDirectChatOpen(true)}
                className="p-2 rounded-full hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                title="Generar enlace wa.me"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="relative z-10 flex-1 p-4 overflow-y-auto space-y-3">
            {/* Encryption notice */}
            <div className="flex justify-center my-1">
              <span className="px-3 py-1 rounded-lg bg-neutral-950/70 border border-neutral-800 text-[11px] text-neutral-400 font-mono">
                🔒 Los mensajes están cifrados de extremo a extremo.
              </span>
            </div>

            {/* Direct wa.me helper card if this contact has a verified phone number */}
            {activeContact.phone && (
              <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-emerald-500/40 text-xs font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Número verificado: {activeContact.phone}</span>
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    Enlace wa.me: https://wa.me/{activeContactCleanPhone}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyContactWaMe}
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedWaMe ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedWaMe ? 'Copiado' : 'Copiar'}</span>
                  </button>

                  <a
                    href={`https://wa.me/${activeContactCleanPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-black" />
                    <span>Abrir en WhatsApp</span>
                  </a>
                </div>
              </div>
            )}

            {/* Message bubbles */}
            {activeMessages.map((msg) => {
              const isMe = msg.senderId === 'me';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-3 text-xs leading-relaxed shadow-md ${
                      isMe
                        ? 'bg-[#005c4b] text-white rounded-tr-none'
                        : 'bg-neutral-900 text-neutral-100 rounded-tl-none border border-neutral-800'
                    }`}
                  >
                    {/* Optional Media Preview */}
                    {msg.imageUrl && (
                      <div className="mb-2 rounded-lg overflow-hidden border border-emerald-500/30">
                        <img
                          src={msg.imageUrl}
                          alt="Media"
                          className="w-full max-h-48 object-contain bg-neutral-950"
                        />
                      </div>
                    )}

                    {/* Text Body */}
                    <div className="whitespace-pre-wrap">{msg.text}</div>

                    {/* Code Snippet if present */}
                    {msg.codeSnippet && (
                      <div className="mt-2 p-2 rounded bg-black/60 font-mono text-[11px] text-emerald-300 border border-emerald-500/30 overflow-x-auto">
                        <pre>
                          <code>{msg.codeSnippet}</code>
                        </pre>
                      </div>
                    )}

                    {/* Voice Note representation if audio */}
                    {msg.isAudio && (
                      <div className="flex items-center gap-2 mt-1 py-1 px-2 rounded bg-black/40">
                        <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                        <div className="flex-1 h-1 bg-neutral-700 rounded-full overflow-hidden">
                          <div className="w-1/2 h-full bg-emerald-400" />
                        </div>
                        <span className="text-[10px] font-mono text-neutral-400">
                          {msg.audioDuration || '0:30'}
                        </span>
                      </div>
                    )}

                    {/* Timestamp & double check */}
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-neutral-400 font-mono">
                      <span>{msg.timestamp}</span>
                      {isMe && <CheckCheck className="w-3.5 h-3.5 text-sky-400" />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className="relative z-10 p-3 bg-neutral-900/95 border-t border-neutral-800 flex items-center gap-2">
            <button
              type="button"
              className="p-2 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <Smile className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsDirectChatOpen(true)}
              className="p-2 text-neutral-400 hover:text-emerald-400 transition-colors cursor-pointer"
              title="Adjuntar o enlace wa.me"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={
                activeContact.isAi
                  ? 'Escribe un mensaje o usa /search, /imagine, /code...'
                  : `Escribe un mensaje para ${activeContact.name}...`
              }
              className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
            />

            {inputText.trim() ? (
              <button
                type="button"
                onClick={handleSendMessage}
                className="p-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-black font-bold transition-all shadow-[0_0_10px_rgba(0,255,102,0.3)] cursor-pointer"
              >
                <Send className="w-4 h-4 text-black" />
              </button>
            ) : (
              <button
                type="button"
                className="p-2 text-neutral-400 hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Direct Chat / Add Phone Number Modal (wa.me) */}
      <DirectChatModal
        isOpen={isDirectChatOpen}
        onClose={() => setIsDirectChatOpen(false)}
        userPhone={userPhone}
        existingPhones={existingPhones}
        onAddContactAndOpenChat={handleAddContactAndOpenChat}
      />

      {/* Stories / Status Viewer Modal */}
      <StatusViewerModal
        statuses={INITIAL_STATUSES}
        initialIndex={0}
        isOpen={isStatusOpen}
        onClose={() => setIsStatusOpen(false)}
      />

      {/* Call Modal */}
      <CallModal
        contact={activeContact}
        isVideo={callState.isVideo}
        isOpen={callState.open}
        onClose={() => setCallState({ open: false, isVideo: false })}
      />
    </div>
  );
};
