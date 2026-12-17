import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Wand2,
  Globe,
  Terminal,
  Radio,
  FileText,
  Repeat,
  Volume2,
  Copy,
  Check,
  Share2,
  Bot,
  RefreshCw,
  Zap,
  Brain,
  BookOpen,
  Gauge,
  ExternalLink,
} from 'lucide-react';
import { IdentityConfig, MemoryEntry, SetaMessage, SetaTool, SoulDirective } from '../../types';
import { SetaImagineStudio } from './SetaImagineStudio';
import { SetaCodeStudio } from './SetaCodeStudio';
import { SetaSearchStudio } from './SetaSearchStudio';
import { SetaVoiceStudio } from './SetaVoiceStudio';
import { SetaSoulMemoryPanel } from './SetaSoulMemoryPanel';
import { SetaInteractiveStoryLab } from './SetaInteractiveStoryLab';
import { SetaBenchmarkLab } from './SetaBenchmarkLab';

interface SetaEngineProps {
  aiHandle?: string;
  soul: SoulDirective[];
  memory: MemoryEntry[];
  identity: IdentityConfig;
  onAddMemory: (category: MemoryEntry['category'], content: string) => void;
  onDeleteMemory: (id: string) => void;
  onAddSoulDirective: (title: string, rule: string) => void;
  onDeleteSoulDirective: (id: string) => void;
  onUpdateIdentity: (identity: IdentityConfig) => void;
  onSendToWhatsApp?: (text: string, mediaUrl?: string) => void;
  initialPrompt?: string;
}

export const SetaEngine: React.FC<SetaEngineProps> = ({
  aiHandle,
  soul,
  memory,
  identity,
  onAddMemory,
  onDeleteMemory,
  onAddSoulDirective,
  onDeleteSoulDirective,
  onUpdateIdentity,
  onSendToWhatsApp,
  initialPrompt,
}) => {
  const [activeTab, setActiveTab] = useState<SetaTool>('general');
  const [inputMessage, setInputMessage] = useState(initialPrompt || '');
  const [useWebSearch, setUseWebSearch] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const displayHandle = aiHandle ? `${aiHandle}@wwsmobile.ai` : '§ETA ★ (@wwsmobile.ai)';

  const [messages, setMessages] = useState<SetaMessage[]>([
    {
      id: 'welcome-1',
      sender: 'seta',
      text: `✌️ ¡Hola! Soy **${identity.name}** (${displayHandle}), conectado a tu **Alma Digital**, **Memoria Persistente** y **Búsqueda Web Externa en Tiempo Real**.\n\nHerramientas del Studio activas:\n- 🎨 **/imagine**: Generador visual cyberpunk y animaciones.\n- 🌐 **/search**: Búsqueda externa en vivo conectada al servidor inteligente.\n- 💻 **/code**: Depurador Android \`IntentHandler.java\` y CodeCraft Benchmark.\n- 🎙️ **/voice**: Interacción vocal bidireccional.\n- 🧠 **Alma & Memoria**: Edita \`SOUL.md\`, \`MEMORY.md\` e \`IDENTITY.md\`.\n- 📖 **Cuentos** & **Benchmark**: Herramientas integradas de tu Studio.\n\n¿Qué construimos o investigamos ahora?`,
      timestamp: 'Ahora',
      tool: 'general',
    },
  ]);

  useEffect(() => {
    if (initialPrompt) {
      setInputMessage(initialPrompt);
    }
  }, [initialPrompt]);

  const quickPrompts = [
    { label: '🌐 /search Novedades de Android Chromium', tool: 'search', text: '/search Novedades recientes de Chromium Android IntentHandler y seguridad web' },
    { label: '🎨 /imagine Hormonas y Silicio', tool: 'imagine', text: '/imagine Hormonas y Silicio (Mente Conectada) con circuitos verde neón' },
    { label: '💻 /code Dispatcher de WhatsApp', tool: 'code', text: '/code Generar dispatcher seguro para WhatsApp en Android Java' },
    { label: '✍️ /rewrite en tono Cyber Hacker', tool: 'rewrite', text: '/rewrite Enviar mensaje de confirmación técnica en tono Cyber Matrix' },
    { label: '🧠 Recuerda mi proyecto sistemobile', tool: 'general', text: 'Recuerda que estoy construyendo el ecosistema wwsmobile conectado a sistemobile y ChatTLDS-ai rBot.' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeTab]);

  const handleSendMessage = async (textToSend?: string, toolOverride?: SetaTool) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    let detectedTool: SetaTool = toolOverride || activeTab;
    if (text.startsWith('/imagine')) detectedTool = 'imagine';
    else if (text.startsWith('/search')) detectedTool = 'search';
    else if (text.startsWith('/code')) detectedTool = 'code';
    else if (text.startsWith('/voice')) detectedTool = 'voice';
    else if (text.startsWith('/rewrite')) detectedTool = 'rewrite';
    else if (text.startsWith('/summarize')) detectedTool = 'summarize';

    // Capture explicit memory request
    if (text.toLowerCase().startsWith('recuerda ')) {
      onAddMemory('Facts', text.slice(9).trim());
    }

    const userMsg: SetaMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      tool: detectedTool,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/seta/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          tool: detectedTool,
          useWebSearch: useWebSearch || detectedTool === 'search',
          aiHandle,
          soul,
          memory,
          identity,
          history: messages.slice(-6),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Error del servidor (${response.status})`);
      }

      const setaReply: SetaMessage = {
        id: `seta-${Date.now()}`,
        sender: 'seta',
        text: data.reply || 'Solicitud procesada correctamente.',
        sources: Array.isArray(data.sources) ? data.sources : [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        tool: data.tool || detectedTool,
      };

      setMessages((prev) => [...prev, setaReply]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'seta',
          text: `⚠️ Error al conectar con el servidor inteligente: ${err?.message || 'Verifica la clave API en Settings > Secrets.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          tool: detectedTool,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeakMessage = (id: string, text: string) => {
    if ('speechSynthesis' in window) {
      if (speakingId === id) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }

      window.speechSynthesis.cancel();
      const clean = text.replace(/[*#`_\[\]()]/g, ' ');
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'es-ES';
      utterance.rate = 1.05;

      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleShareToWhatsApp = (text: string) => {
    if (onSendToWhatsApp) {
      onSendToWhatsApp(text);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 font-sans">
      {/* Brand Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/40 bg-neutral-950/85 backdrop-blur-xl p-6 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 md:w-24 md:h-24 shrink-0 flex items-center justify-center">
              <div className="absolute inset-0 rounded-2xl bg-emerald-500/20 blur-xl animate-pulse" />
              <img
                src="/assets/aistudio/Meta_AI_888779107_1163346239589918_268526040965695762_n_20261202_064329_b36c59eb.gif"
                alt="§ETA ★ Logo"
                className="relative z-10 w-full h-full object-contain rounded-full border border-emerald-400/50 filter drop-shadow-[0_0_15px_#00ff66]"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                  <span className="text-emerald-400 font-mono">§ETA ★ Studio</span>
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-mono">
                  {displayHandle}
                </span>
              </div>
              <p className="text-xs md:text-sm text-neutral-300 max-w-xl leading-relaxed">
                Motor inteligente con Alma Digital (SOUL), Memoria Persistente (MEMORY), búsqueda web externa en tiempo real y herramientas del Studio conectadas a wwsmobile y sistemobile.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-neutral-900/90 border border-emerald-500/30 px-4 py-2.5 rounded-xl font-mono text-xs shrink-0">
            <Zap className="w-4 h-4 text-emerald-400" />
            <div className="flex flex-col">
              <span className="text-neutral-400">Memoria &amp; Alma</span>
              <span className="text-emerald-300 font-bold">
                {memory.length} recuerdos · {soul.length} reglas
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Studio Tool Selector Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-neutral-950/85 backdrop-blur-md border border-emerald-500/30">
        {[
          { id: 'general', label: 'Chat IA', icon: Bot },
          { id: 'soul', label: 'Alma y Memoria', icon: Brain },
          { id: 'search', label: 'Web en Vivo (/search)', icon: Globe },
          { id: 'imagine', label: 'Imagine (/imagine)', icon: Wand2 },
          { id: 'code', label: 'Code Studio (/code)', icon: Terminal },
          { id: 'voice', label: 'Voz (/voice)', icon: Radio },
          { id: 'story', label: 'Cuentos (/story)', icon: BookOpen },
          { id: 'benchmark', label: 'Benchmark JS', icon: Gauge },
          { id: 'rewrite', label: 'Reescribir', icon: Repeat },
          { id: 'summarize', label: 'Resumir', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SetaTool)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-600 text-black font-bold shadow-[0_0_15px_rgba(0,255,102,0.4)]'
                  : 'text-neutral-300 hover:text-white hover:bg-neutral-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-black' : 'text-emerald-400'}`} />
              <span className="whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dedicated Tool Views */}
      {activeTab === 'soul' ? (
        <SetaSoulMemoryPanel
          soul={soul}
          memory={memory}
          identity={identity}
          aiHandle={aiHandle}
          onAddMemory={onAddMemory}
          onDeleteMemory={onDeleteMemory}
          onAddSoulDirective={onAddSoulDirective}
          onDeleteSoulDirective={onDeleteSoulDirective}
          onUpdateIdentity={onUpdateIdentity}
        />
      ) : activeTab === 'imagine' ? (
        <SetaImagineStudio
          onSendToChat={(prompt, _url, style) => {
            handleSendMessage(`/imagine ${prompt} (Estilo: ${style})`, 'imagine');
            setActiveTab('general');
          }}
          onSendToWhatsApp={(prompt, url) => {
            if (onSendToWhatsApp) {
              onSendToWhatsApp(`🎨 Creado con §ETA ★ Imagine:\n"${prompt}"`, url);
            }
          }}
        />
      ) : activeTab === 'code' ? (
        <SetaCodeStudio
          onSendToChat={(code) => {
            handleSendMessage(`/code ${code}`, 'code');
            setActiveTab('general');
          }}
        />
      ) : activeTab === 'search' ? (
        <SetaSearchStudio
          aiHandle={aiHandle}
          soul={soul}
          memory={memory}
          identity={identity}
        />
      ) : activeTab === 'voice' ? (
        <SetaVoiceStudio />
      ) : activeTab === 'story' ? (
        <SetaInteractiveStoryLab />
      ) : activeTab === 'benchmark' ? (
        <SetaBenchmarkLab />
      ) : (
        /* General Chat & Rewrite & Summarize View */
        <div className="flex flex-col rounded-2xl border border-emerald-500/30 bg-neutral-950/85 backdrop-blur-xl shadow-2xl overflow-hidden min-h-[550px]">
          {/* Web Grounding Toggle Bar */}
          <div className="px-4 py-2.5 bg-neutral-900/90 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-2 text-emerald-400">
              <Brain className="w-4 h-4" />
              <span>{identity.name} · {displayHandle}</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
              <input
                type="checkbox"
                checked={useWebSearch}
                onChange={(e) => setUseWebSearch(e.target.checked)}
                className="accent-emerald-500"
              />
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span>Búsqueda web externa en tiempo real</span>
            </label>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4 max-h-[600px]">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-emerald-500/40 bg-neutral-900 flex items-center justify-center">
                    {isUser ? (
                      <span className="text-xs font-mono font-bold text-emerald-400">TÚ</span>
                    ) : (
                      <img
                        src="/assets/aistudio/Meta_AI_888779107_1163346239589918_268526040965695762_n_20261202_064329_b36c59eb.gif"
                        alt="§ETA ★"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-100 rounded-tr-none'
                        : 'bg-neutral-900/90 border border-neutral-800 text-neutral-100 rounded-tl-none shadow-lg'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 text-[11px] font-mono text-neutral-400 pb-1.5 mb-2 border-b border-neutral-800/80">
                      <span className="font-semibold text-emerald-400">
                        {isUser ? 'Tú' : displayHandle}
                      </span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div className="whitespace-pre-wrap font-sans text-neutral-200">
                      {msg.text}
                    </div>

                    {/* External Web Grounding Citations */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-neutral-800/80 space-y-1.5">
                        <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          <span>Fuentes Web Externas ({msg.sources.length}):</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, i) => (
                            <a
                              key={i}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-950 border border-neutral-800 hover:border-emerald-500/50 text-[11px] font-mono text-sky-300 hover:text-emerald-300 transition-colors"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span className="max-w-[200px] truncate">{src.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions on Assistant Messages */}
                    {!isUser && (
                      <div className="mt-3 pt-2 border-t border-neutral-800/60 flex items-center gap-3 text-xs font-mono text-neutral-400">
                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          className="flex items-center gap-1 hover:text-emerald-400 transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === msg.id ? 'Copiado' : 'Copiar'}</span>
                        </button>

                        <button
                          onClick={() => handleSpeakMessage(msg.id, msg.text)}
                          className={`flex items-center gap-1 transition-colors cursor-pointer ${
                            speakingId === msg.id ? 'text-teal-400 font-bold' : 'hover:text-emerald-400'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{speakingId === msg.id ? 'Detener voz' : 'Escuchar'}</span>
                        </button>

                        {onSendToWhatsApp && (
                          <button
                            onClick={() => handleShareToWhatsApp(msg.text)}
                            className="flex items-center gap-1 hover:text-emerald-300 transition-colors ml-auto text-emerald-400 font-semibold cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Enviar a WhatsApp</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3 text-emerald-400 text-xs font-mono p-3 bg-neutral-900/60 rounded-xl w-fit">
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                <span>{displayHandle} procesando con alma, memoria y web externa...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          <div className="px-4 py-2 border-t border-neutral-800 bg-neutral-950/60 flex items-center gap-2 overflow-x-auto">
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p.text, p.tool as SetaTool)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-emerald-500/40 text-neutral-300 hover:text-emerald-300 text-xs font-mono transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Input Box Bar */}
          <div className="p-4 border-t border-emerald-500/20 bg-neutral-950/90 flex gap-2 items-center">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={`Consulta a ${displayHandle} (/imagine, /search, /code, 'recuerda ...')`}
              className="flex-1 px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-100 placeholder-neutral-500 font-sans"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputMessage.trim()}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(0,255,102,0.3)] transition-all cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4 text-black" />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
