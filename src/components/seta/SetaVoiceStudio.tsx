import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, Radio } from 'lucide-react';

interface SetaVoiceStudioProps {
  onSpeakText?: (text: string) => void;
}

export const SetaVoiceStudio: React.FC<SetaVoiceStudioProps> = () => {
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState(
    '¿Cómo funciona la sanitización de IntentHandler.java en Chromium para WhatsApp?'
  );
  const [aiSpeechResponse, setAiSpeechResponse] = useState(
    '§ETA ★ informa: Chromium valida cada intento entrante verificando el nombre del paquete com.whatsapp y bloqueando esquemas no confiables como javascript y datos crudos para prevenir inyecciones.'
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Equalizer waveform animation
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
          height = Math.sin(phase + i * 0.4) * 20 + 25 + Math.random() * 8;
        }

        const x = i * (barWidth + 2);
        const y = (canvas.height - height) / 2;

        ctx.fillStyle = active ? '#00ff66' : '#262626';
        if (active) {
          ctx.shadowColor = '#00ff66';
          ctx.shadowBlur = 8;
        } else {
          ctx.shadowBlur = 0;
        }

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

  // Handle Speech Synthesis
  const handlePlayVoice = () => {
    if ('speechSynthesis' in window) {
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

      utterance.onend = () => {
        setIsPlaying(false);
      };
      utterance.onerror = () => {
        setIsPlaying(false);
      };

      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('La síntesis de voz no está disponible en este navegador.');
    }
  };

  // Handle Voice Recognition
  const handleToggleListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Simulate listening experience if browser doesn't permit Web Speech Recognition
      setIsListening(true);
      setTimeout(() => {
        setSpokenTranscript('Explicar el IntentHandler de Android para WhatsApp en Chromium.');
        setIsListening(false);
      }, 2000);
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-ES';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setSpokenTranscript(text);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <div className="bg-neutral-950/80 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-neutral-200">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-emerald-500/20 mb-5">
        <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
          <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>§ETA ★ Voice Assistant</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/30">
              /voice
            </span>
          </h3>
          <p className="text-xs text-neutral-400">
            Interacción por voz bidireccional y lectura auditiva en tiempo real como en Meta AI
          </p>
        </div>
      </div>

      {/* Voice Waveform Display */}
      <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-neutral-900/60 border border-emerald-500/20 mb-6">
        <canvas ref={canvasRef} width={280} height={60} className="mb-4" />

        <div className="flex items-center gap-4">
          <button
            onClick={handleToggleListening}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
              isListening
                ? 'bg-rose-600 text-white shadow-[0_0_20px_#f43f5e] animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-500 text-black shadow-[0_0_15px_rgba(0,255,102,0.4)]'
            }`}
            title={isListening ? 'Detener micrófono' : 'Hablar con §ETA ★'}
          >
            {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          <button
            onClick={handlePlayVoice}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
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
            ? '🎙️ Escuchando tu voz...'
            : isPlaying
            ? '🔊 §ETA ★ reproduciendo respuesta por voz...'
            : 'Toca el micrófono para hablar o el altavoz para escuchar'}
        </div>
      </div>

      {/* Transcripts and Response Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
        <div className="p-3.5 rounded-xl bg-neutral-900/70 border border-neutral-800">
          <div className="font-mono text-neutral-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
            <span>Tu Entrada de Voz</span>
          </div>
          <p className="text-neutral-200 italic font-medium">"{spokenTranscript}"</p>
        </div>

        <div className="p-3.5 rounded-xl bg-neutral-900/70 border border-emerald-500/20">
          <div className="font-mono text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Respuesta Sintetizada §ETA ★</span>
          </div>
          <p className="text-neutral-200">{aiSpeechResponse}</p>
        </div>
      </div>
    </div>
  );
};
