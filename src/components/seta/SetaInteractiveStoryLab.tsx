import React, { useState } from 'react';
import { BookOpen, Volume2, VolumeX, Sparkles, Compass } from 'lucide-react';

export const SetaInteractiveStoryLab: React.FC = () => {
  const [fontSize, setFontSize] = useState(17);
  const [chapter, setChapter] = useState<'inicio' | 'montana' | 'rio'>('inicio');
  const [speaking, setSpeaking] = useState(false);

  const storyText =
    chapter === 'inicio'
      ? 'Al caer la tarde sobre el sendero de piedra, Mateo descubrió una pequeña libreta cubierta de dibujos arquitectónicos y mapas antiguos. Cada página cambiaba según la ruta que elegía seguir.'
      : chapter === 'montana'
      ? 'Desde el mirador norte, las luces del pueblo formaban una constelación exacta sobre el valle, señalando la antigua estación meteorológica donde esperaba el núcleo digital.'
      : 'Junto al río, el sonido constante del agua revelaba un puente de madera oculto entre los sauces centenarios, conectado por finos trazos de luz verde neón.';

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(storyText);
    utterance.lang = 'es-ES';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="bg-neutral-950/85 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-neutral-200 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-emerald-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-500/40 flex items-center justify-center text-amber-300">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>El Bosque de Papel · El Farol del Valle</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                /story
              </span>
            </h3>
            <p className="text-xs text-neutral-400">
              Herramienta de lectura interactiva y narración por voz del Studio §ETA ★
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFontSize((s) => Math.max(14, s - 2))}
            className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-emerald-500/50 text-xs font-bold cursor-pointer"
          >
            A-
          </button>
          <button
            onClick={() => setFontSize((s) => Math.min(24, s + 2))}
            className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-emerald-500/50 text-xs font-bold cursor-pointer"
          >
            A+
          </button>
          <button
            onClick={handleSpeak}
            className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{speaking ? 'Detener' : 'Escuchar lectura'}</span>
          </button>
        </div>
      </div>

      <div
        className="p-6 rounded-2xl bg-[#111814] border border-emerald-500/20 text-neutral-100 leading-relaxed font-serif transition-all"
        style={{ fontSize: `${fontSize}px` }}
      >
        {storyText}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-sans">
        <button
          onClick={() => setChapter('inicio')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            chapter === 'inicio'
              ? 'bg-emerald-950/70 border-emerald-400 text-white font-semibold'
              : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:border-emerald-500/40'
          }`}
        >
          <Compass className="w-4 h-4 text-emerald-400 mb-1" />
          Reiniciar en el sendero
        </button>

        <button
          onClick={() => setChapter('montana')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            chapter === 'montana'
              ? 'bg-emerald-950/70 border-emerald-400 text-white font-semibold'
              : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:border-emerald-500/40'
          }`}
        >
          <Sparkles className="w-4 h-4 text-sky-400 mb-1" />
          Subir al mirador norte
        </button>

        <button
          onClick={() => setChapter('rio')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            chapter === 'rio'
              ? 'bg-emerald-950/70 border-emerald-400 text-white font-semibold'
              : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:border-emerald-500/40'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-400 mb-1" />
          Seguir la orilla del río
        </button>
      </div>
    </div>
  );
};
