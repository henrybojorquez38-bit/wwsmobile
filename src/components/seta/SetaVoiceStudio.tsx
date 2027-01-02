import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, Radio, AlertTriangle, Send, RefreshCw } from 'lucide-react';

interface SetaVoiceStudioProps {
  onSpeakText?: (text: string) => void;
}

export const SetaVoiceStudio: React.FC<SetaVoiceStudioProps> = () => {
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingReply, setIsLoadingReply] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [aiSpeechResponse, setAiSpeechResponse] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recognitionRef = useRef<{ stop?: () => void } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const renderWave = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const active = isPlaying || isListening;
      const bars = 24;
      const barWidth = canvas.width / bars - 2;

      for (let i = 0; i < bars; i++) {
        let height = 4;
        if (active) {
          height = Math.sin(phase + i * 0.4) * 20 + 25;
        }

        const x = i * (barWidth + 2);
        const y = (canvas.height - height) / 2;

        ctx.fillStyle = active ? '#00ff66' : '#262626';
        ctx.shadowColor = active ? '#00ff66' : 'transparent';
        ctx.shadowBlur = active ? 8 : 0;

        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, height, 2);
        ctx.fill();
      }

      phase += 0.15;
      animId = requestAnimationFrame(renderWave);
    };

    renderWave();

    return () => cancelAnimationFrame(animId);
  }, [isPlaying, isListening]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleAskServer = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setIsLoadingReply(true);
    setVoiceError(null);
    try {
      const response = await fetch('/api/seta/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, tool: 'voice' }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'No se pudo obtener respuesta del servidor.');
      }
      setAiSpeechResponse(String(data?.reply || '').trim());
    } catch (err) {
      setVoiceError(
        err instanceof Error ? err.message : 'Error al conectar con el servidor de §ETA ★.'
      );
    } finally {
      setIsLoadingReply(false);
    }
  };

  const handlePlayVoice = () => {
    setVoiceError(null);
    if (!aiSpeechResponse.trim()) {
      setVoiceError('Primero genera una respuesta para poder reproducirla.');
      return;
    }
    if (!('speechSynthesis' in window)) {
      setVoiceError('La síntesis de voz no está disponible en este navegador.');
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(aiSpeechResponse);
    utterance.lang = 'es-ES';
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => {
      setIsPlaying(false);
      setVoiceError('No se pudo reproducir el audio en este navegador.');
    };

    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleListening = () => {
    setVoiceError(null);
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        'El reconocimiento de voz no está disponible en este navegador. Puedes escribir tu consulta abajo.'
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop?.();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'es-ES';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
        const text = event.results[0]?.[0]?.transcript || '';
        setSpokenTranscript(text);
        setIsListening(false);
        if (text.trim()) {
          void handleAskServer(text);
        }
      };
      recognition.onerror = (event: { error?: string }) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setVoiceError('Permiso de micrófono denegado. Habilítalo en tu navegador para dictar.');
        } else if (event.error && event.error !== 'no-speech' && event.error !== 'aborted') {
          setVoiceError(`Error de reconocimiento de voz: ${event.error}`);
        }
      };
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('No se pudo iniciar el micrófono en este navegador.');
    }
  };

  return (
    <div className="bg-neutral-950/80 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-neutral-200">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-emerald-500/20 mb-5">
        <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
          <Radio className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>§ETA ★ Voice Assistant</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/30">
              /voice
            </span>
          </h3>
          <p className="text-xs text-neutral-400">
            Dictado real por micrófono, respuesta del servidor y lectura por voz del navegador
          </p>
        </div>
      </div>

      {/* Voice Waveform Display */}
      <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-neutral-900/60 border border-emerald-500/20 mb-5">
        <canvas ref={canvasRef} width={280} height={60} className="mb-4" />

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleToggleListening}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-600 text-white shadow-[0_0_20px_#f43f5e] animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-500 text-black shadow-[0_0_15px_rgba(0,255,102,0.4)]'
            }`}
            title={isListening ? 'Detener micrófono' : 'Hablar con §ETA ★'}
          >
            {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          <button
            type="button"
            onClick={handlePlayVoice}
            disabled={!aiSpeechResponse.trim() && !isPlaying}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 ${
              isPlaying
                ? 'bg-teal-600 text-white shadow-[0_0_20px_#14b8a6] animate-pulse'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700'
            }`}
            title={isPlaying ? 'Pausar audio' : 'Escuchar respuesta de §ETA ★'}
          >
            {isPlaying ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6 text-emerald-400" />}
          </button>
        </div>

        <div className="text-xs font-mono text-neutral-400 mt-3 text-center">
          {isListening
            ? 'Escuchando tu micrófono...'
            : isLoadingReply
            ? 'Consultando servidor §ETA ★...'
            : isPlaying
            ? 'Reproduciendo respuesta por voz...'
            : 'Toca el micrófono para dictar o escribe tu consulta abajo'}
        </div>
      </div>

      {voiceError && (
        <div className="mb-4 p-3 rounded-xl bg-amber-950/50 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{voiceError}</span>
        </div>
      )}

      {/* Manual / Captured Input + Real Response */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
        <div className="p-3.5 rounded-xl bg-neutral-900/70 border border-neutral-800 space-y-2">
          <div className="font-mono text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
            <span>Entrada de Voz / Texto</span>
          </div>
          <textarea
            value={spokenTranscript}
            onChange={(e) => setSpokenTranscript(e.target.value)}
            rows={3}
            placeholder="Dicta con el micrófono o escribe aquí tu consulta..."
            className="w-full px-3 py-2 rounded-lg bg-black/50 border border-neutral-700 focus:border-emerald-500 focus:outline-none text-xs text-neutral-100 placeholder-neutral-500 resize-none"
          />
          <button
            type="button"
            onClick={() => void handleAskServer(spokenTranscript)}
            disabled={isLoadingReply || !spokenTranscript.trim()}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            {isLoadingReply ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>Consultar §ETA ★</span>
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-neutral-900/70 border border-emerald-500/20 space-y-2">
          <div className="font-mono text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Respuesta Real §ETA ★</span>
          </div>
          <p className="text-neutral-200 whitespace-pre-wrap leading-relaxed min-h-[72px]">
            {aiSpeechResponse || 'Sin respuesta aún. Envía una consulta por voz o texto.'}
          </p>
        </div>
      </div>
    </div>
  );
};
