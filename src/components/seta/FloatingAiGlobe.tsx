import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Globe,
  Sparkles,
  Brain,
  Maximize2,
  Volume2,
  ExternalLink,
  Move,
} from 'lucide-react';
import { GroundingSource, IdentityConfig, MemoryEntry, SoulDirective } from '../../types';

interface FloatingMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  sources?: GroundingSource[];
  timestamp: string;
}

interface FloatingAiGlobeProps {
  aiHandle: string;
  soul: SoulDirective[];
  memory: MemoryEntry[];
  identity: IdentityConfig;
  onExpandStudio: () => void;
  onAddMemory?: (content: string) => void;
  onOpenCubeChat?: () => void;
}

export const FloatingAiGlobe: React.FC<FloatingAiGlobeProps> = ({
  aiHandle,
  soul,
  memory,
  identity,
  onExpandStudio,
  onAddMemory,
  onOpenCubeChat,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? Math.max(16, window.innerWidth - 92) : 280,
    y: typeof window !== 'undefined' ? Math.max(80, window.innerHeight - 160) : 420,
  });
  const [input, setInput] = useState('');
  const [useWebSearch, setUseWebSearch] = useState(true);
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<FloatingMessage[]>([
    {
      id: 'globe-welcome',
      sender: 'ai',
      text: `✌️ Hola, soy **${aiHandle}@wwsmobile.ai**. Tengo cargada tu memoria, alma digital y conexión web en tiempo real. Puedes arrastrar este globo a cualquier lugar.`,
      timestamp: 'Ahora',
    },
  ]);

  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Keep globe inside viewport on resize
  useEffect(() => {
    const handleResize = () => {
      setPosition((pos) => ({
        x: Math.min(Math.max(12, pos.x), window.innerWidth - 76),
        y: Math.min(Math.max(12, pos.y), window.innerHeight - 76),
      }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      dragRef.current.moved = true;
    }

    const maxX = window.innerWidth - 74;
    const maxY = window.innerHeight - 74;
    setPosition({
      x: Math.min(Math.max(10, dragRef.current.origX + dx), maxX),
      y: Math.min(Math.max(10, dragRef.current.origY + dy), maxY),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    const wasMoved = dragRef.current.moved;
    dragRef.current.dragging = false;
    if (!wasMoved) {
      setIsOpen((prev) => !prev);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput('');

    // Quick memory capture command ("recuerda ...")
    if (text.toLowerCase().startsWith('recuerda ') && onAddMemory) {
      onAddMemory(text.slice(9).trim());
    }

    const userMsg: FloatingMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/seta/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          tool: useWebSearch ? 'search' : 'general',
          useWebSearch,
          aiHandle,
          soul,
          memory,
          identity,
          history: messages.slice(-4).map((m) => ({
            sender: m.sender === 'user' ? 'user' : 'seta',
            text: m.text,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error conectando con el servidor inteligente');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: data.reply,
          sources: data.sources || [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: `Aviso del servidor inteligente: ${err?.message || 'No se pudo procesar tu solicitud.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[*#`_\[\]()]/g, ' '));
      u.lang = 'es-ES';
      window.speechSynthesis.speak(u);
    }
  };

  // Compute smart popup position near the globe
  const panelLeft =
    typeof window !== 'undefined'
      ? Math.min(Math.max(12, position.x - 290), window.innerWidth - 360)
      : 20;
  const panelTop =
    typeof window !== 'undefined'
      ? Math.min(Math.max(12, position.y - 460), window.innerHeight - 480)
      : 40;

  return (
    <>
      {/* Draggable Floating AI Globe */}
      <div
        className="fixed z-50 select-none"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
      >
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="touch-none relative w-16 h-16 rounded-full p-1 bg-gradient-to-tr from-emerald-400 via-cyan-400 to-purple-500 shadow-[0_0_25px_rgba(0,255,102,0.55)] hover:scale-105 active:scale-95 transition-transform cursor-grab active:cursor-grabbing group"
          title={`Arrastra o toca para abrir ${aiHandle}@wwsmobile.ai`}
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-neutral-950 flex items-center justify-center p-0.5">
            <img
              src="/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg"
              alt="Globo IA"
              className="w-full h-full object-cover rounded-full pointer-events-none"
            />
          </div>
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-neutral-950 border border-emerald-500/60 text-[9px] font-mono text-emerald-300 whitespace-nowrap shadow">
            @{aiHandle}
          </span>
        </button>
      </div>

      {/* Expandable Floating Chat Window */}
      {isOpen && (
        <div
          className="fixed z-50 w-[340px] sm:w-[360px] h-[460px] rounded-2xl border border-emerald-500/50 bg-neutral-950/95 backdrop-blur-2xl shadow-2xl flex flex-col overflow-hidden"
          style={{
            left: `${panelLeft}px`,
            top: `${panelTop}px`,
          }}
        >
          {/* Header */}
          <div className="px-4 py-3 bg-neutral-900/95 border-b border-emerald-500/20 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/assets/aistudio/Screenshot_2026-12-25-21-03-01-63_99c04817c0de5652397fc8b56c3b3817_0f6d2583.jpg"
                alt="IA"
                className="w-8 h-8 rounded-full object-cover border border-emerald-400/50 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {aiHandle}@wwsmobile.ai
                </div>
                <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                  <Brain className="w-3 h-3" />
                  <span>Alma &amp; Memoria Activas</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => {
                  setIsOpen(false);
                  onExpandStudio();
                }}
                className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-emerald-300 cursor-pointer"
                title="Abrir Studio completo"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Live Web Search Toggle Strip */}
          <div className="px-3 py-1.5 bg-neutral-900/60 border-b border-neutral-800 flex items-center justify-between text-[11px] font-mono">
            <label className="flex items-center gap-1.5 cursor-pointer text-neutral-300">
              <input
                type="checkbox"
                checked={useWebSearch}
                onChange={(e) => setUseWebSearch(e.target.checked)}
                className="accent-emerald-500"
              />
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span>Búsqueda web externa en vivo</span>
            </label>
            <span className="text-neutral-500 flex items-center gap-1">
              <Move className="w-3 h-3" /> Movible
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
            {/* Nodo Cubo Verde status message */}
            <div className="rounded-2xl p-3 bg-black/65 border border-[#00ff66]/45 text-neutral-100 space-y-1.5 shadow-[0_0_12px_rgba(0,255,102,0.12)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-[#00ff66]">
                  Nodo Cubo Verde
                </span>
                <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 border border-[#00ff66]/40 px-1.5 py-0.5 rounded-full">
                  Activo
                </span>
              </div>
              <p className="text-xs leading-relaxed text-neutral-100">
                El Chat del cubo está desbloqueado y activo. Usa las pestañas de Chats, Estados,
                Comunidades y Llamadas.
              </p>
              {onOpenCubeChat && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenCubeChat();
                  }}
                  className="mt-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 hover:brightness-110 text-white font-mono font-bold text-[10px] cursor-pointer"
                >
                  Abrir Chat del cubo
                </button>
              )}
            </div>

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3 py-2 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#005c4b] text-white rounded-tr-none'
                      : 'bg-neutral-900 border border-neutral-800 text-neutral-100 rounded-tl-none'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{m.text}</div>

                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2 pt-1.5 border-t border-neutral-800 space-y-1">
                      <div className="text-[10px] font-mono text-emerald-400">Fuentes Web:</div>
                      {m.sources.slice(0, 3).map((s, idx) => (
                        <a
                          key={idx}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[10px] text-sky-300 hover:underline truncate"
                        >
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{s.title}</span>
                        </a>
                      ))}
                    </div>
                  )}

                  {m.sender === 'ai' && (
                    <button
                      onClick={() => handleSpeak(m.text)}
                      className="mt-1.5 text-[10px] font-mono text-neutral-400 hover:text-emerald-400 flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Escuchar</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Conectando con servidor inteligente...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-2.5 bg-neutral-900/95 border-t border-neutral-800 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Escribe o di 'recuerda ...'"
              className="flex-1 px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-700 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
