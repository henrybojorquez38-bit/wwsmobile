import React, { useState } from 'react';
import { Sparkles, Play, RefreshCw, Download, Share2, Check, Wand2, Layers, Cpu } from 'lucide-react';

interface SetaImagineStudioProps {
  onSendToChat?: (imagePrompt: string, imageUrl: string, style: string) => void;
  onSendToWhatsApp?: (imagePrompt: string, imageUrl: string) => void;
}

export const SetaImagineStudio: React.FC<SetaImagineStudioProps> = ({
  onSendToChat,
  onSendToWhatsApp,
}) => {
  const [prompt, setPrompt] = useState('Guerrero cibernético en el templo Matrix con circuitos verde neón y aura cuántica');
  const [selectedStyle, setSelectedStyle] = useState('Cyberpunk Matrix');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  // Styles like Meta AI
  const styles = [
    { id: 'Cyberpunk Matrix', label: 'Matrix Cyberpunk', color: '#00ff66' },
    { id: 'Anime Digital', label: 'Anime Digital', color: '#38bdf8' },
    { id: 'Hiperrealista 8K', label: 'Hiperrealista 8K', color: '#f59e0b' },
    { id: '3D Octane Render', label: '3D Render', color: '#a855f7' },
    { id: 'Retro Synthwave', label: 'Synthwave', color: '#ec4899' },
  ];

  const presets = [
    'Logo holográfico de §ETA ★ flotando en una cascada de código binario esmeralda',
    'Hormonas y Silicio (Mente Conectada): núcleo de procesador de alta tecnología con conexiones neuronales azul eléctrico y oro rosa',
    'Smartphone Android ejecutando Chromium con líneas de datos WhatsApp en órbita',
    'Arquitectura de red neuronal cuántica con cristales de silicio y runas luminosas',
  ];

  // Current visual simulation representation
  const [currentVisual, setCurrentVisual] = useState<{
    prompt: string;
    style: string;
    seed: number;
  }>({
    prompt: 'Guerrero cibernético en el templo Matrix con circuitos verde neón y aura cuántica',
    style: 'Cyberpunk Matrix',
    seed: 42,
  });

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setCurrentVisual({
        prompt,
        style: selectedStyle,
        seed: Math.floor(Math.random() * 10000),
      });
      setIsGenerating(false);
    }, 900);
  };

  const handleAnimate = () => {
    setIsAnimated(!isAnimated);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(`/imagine ${prompt} --style ${selectedStyle}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareToWhatsApp = () => {
    if (onSendToWhatsApp) {
      onSendToWhatsApp(currentVisual.prompt, `/assets/aistudio/Meta_AI_sai_logo_transparent_20261106_022746_37f859d2.png`);
      setShared(true);
      setTimeout(() => setShared(false), 2500);
    }
  };

  return (
    <div className="bg-neutral-950/80 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-neutral-200">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-emerald-500/20 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Wand2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>§ETA ★ Imagine Engine</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/30">
                /imagine
              </span>
            </h3>
            <p className="text-xs text-neutral-400">
              Generador visual interactivo y motor de animación idéntico a Meta AI
            </p>
          </div>
        </div>

        {/* Action tags */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            onClick={handleCopyPrompt}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-emerald-500/50 text-neutral-300 hover:text-white transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Layers className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copiado' : 'Copiar Prompt'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Visual Display on left, controls on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Visual Canvas / Render */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="relative w-full aspect-square max-w-[480px] rounded-xl overflow-hidden border border-emerald-500/40 bg-neutral-900 shadow-2xl group">
            {/* Visual Artistic Render Simulation with Canvas Elements */}
            <div
              className={`w-full h-full relative flex flex-col items-center justify-center p-8 transition-transform duration-700 ${
                isAnimated ? 'scale-105' : 'scale-100'
              }`}
              style={{
                background:
                  selectedStyle === 'Cyberpunk Matrix'
                    ? 'radial-gradient(circle at 50% 40%, #062b19 0%, #03140c 50%, #020704 100%)'
                    : selectedStyle === 'Anime Digital'
                    ? 'radial-gradient(circle at 50% 40%, #0c233c 0%, #061220 50%, #02070c 100%)'
                    : 'radial-gradient(circle at 50% 40%, #1e122e 0%, #0c0816 50%, #050308 100%)',
              }}
            >
              {/* Circuit Grid Lines */}
              <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#00ff66_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* Animated Matrix Scanner Bar when Animated */}
              {isAnimated && (
                <div
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#00ff66] animate-pulse z-10"
                  style={{
                    animation: 'scannerMove 2.5s ease-in-out infinite alternate',
                  }}
                />
              )}

              {/* Center Hologram Artwork: SAI Cyber Logo with Neon Aura */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
                  {/* Glowing Back Ring */}
                  <div
                    className={`absolute inset-0 rounded-full blur-xl opacity-60 transition-all duration-1000 ${
                      isAnimated
                        ? 'bg-gradient-to-tr from-emerald-500 via-teal-400 to-purple-600 scale-110 animate-spin'
                        : 'bg-emerald-500/40'
                    }`}
                    style={{ animationDuration: '8s' }}
                  />

                  {/* SAI Logo */}
                  <img
                    src="/assets/aistudio/Meta_AI_sai_logo_transparent_20261106_022746_37f859d2.png"
                    alt="§ETA ★ Logo Artwork"
                    className={`relative z-10 w-full h-full object-contain filter drop-shadow-[0_0_20px_rgba(0,255,102,0.6)] transition-all duration-500 ${
                      isGenerating ? 'blur-sm scale-95 opacity-50' : 'blur-0 scale-100 opacity-100'
                    }`}
                  />
                </div>

                {/* Subtitle tag */}
                <div className="mt-4 px-3 py-1 rounded-full bg-neutral-950/80 border border-emerald-500/40 text-[11px] font-mono text-emerald-300 backdrop-blur-md">
                  §ETA ★ // {currentVisual.style} · Seed #{currentVisual.seed}
                </div>
              </div>

              {/* Loading Indicator */}
              {isGenerating && (
                <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md flex flex-col items-center justify-center gap-3 z-20">
                  <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
                  <span className="text-sm font-mono text-emerald-300">
                    Procesando prompt con §ETA ★ Imagine...
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Actions Overlay */}
            <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 p-2 bg-neutral-950/90 backdrop-blur-md rounded-lg border border-emerald-500/30 text-xs">
              <button
                onClick={handleAnimate}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-all ${
                  isAnimated
                    ? 'bg-emerald-600 text-white shadow-[0_0_12px_rgba(0,255,102,0.5)] font-bold'
                    : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
                }`}
                title="Animar imagen como en Meta AI (/animate)"
              >
                <Play className={`w-3.5 h-3.5 ${isAnimated ? 'fill-white' : ''}`} />
                <span>{isAnimated ? 'Animación Activa' : 'Animar (/animate)'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleShareToWhatsApp}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-950/80 border border-emerald-500/50 hover:bg-emerald-900 text-emerald-300 font-medium transition-colors"
                  title="Compartir directo a WhatsApp"
                >
                  {shared ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{shared ? '¡Enviado a WhatsApp!' : 'A WhatsApp'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Prompt Input, Styles, Presets */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Prompt Input */}
          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1.5">
              Describe lo que deseas imaginar:
            </label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl bg-neutral-900/90 border border-neutral-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-100 placeholder-neutral-500 font-sans resize-none"
                placeholder="Ejemplo: Un circuito cuántico holográfico con el logo §ETA ★..."
              />
            </div>
          </div>

          {/* Style Selector */}
          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1.5">
              Estilo Visual:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {styles.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    selectedStyle === style.id
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-400 shadow-[0_0_10px_rgba(0,255,102,0.3)] font-bold'
                      : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-400 border border-neutral-800'
                  }`}
                >
                  <span
                    className="inline-block w-2 h-2 rounded-full mr-1.5"
                    style={{ backgroundColor: style.color }}
                  />
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Suggested Prompts */}
          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1.5">
              Sugerencias Rápidas:
            </label>
            <div className="flex flex-col gap-1.5">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => setPrompt(p)}
                  className="text-left text-xs p-2 rounded-lg bg-neutral-900/70 hover:bg-neutral-800 border border-neutral-800/80 hover:border-emerald-500/40 text-neutral-300 hover:text-emerald-300 transition-colors line-clamp-1"
                >
                  ✨ {p}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-black font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,102,0.4)] transition-all cursor-pointer disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin text-black" />
            ) : (
              <Sparkles className="w-4 h-4 text-black" />
            )}
            <span>Generar con §ETA ★ Imagine</span>
          </button>
        </div>
      </div>
    </div>
  );
};
