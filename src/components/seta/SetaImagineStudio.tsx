import React, { useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  Share2,
  Check,
  Wand2,
  Layers,
  AlertTriangle,
  MessageSquare,
} from 'lucide-react';

interface SetaImagineStudioProps {
  onSendToChat?: (imagePrompt: string, imageUrl: string, style: string) => void;
  onSendToWhatsApp?: (imagePrompt: string, imageUrl: string) => void;
}

export const SetaImagineStudio: React.FC<SetaImagineStudioProps> = ({
  onSendToChat,
  onSendToWhatsApp,
}) => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('Cyberpunk Matrix');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultText, setResultText] = useState<string | null>(null);
  const [resultMeta, setResultMeta] = useState<{ style: string; timestamp: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const styles = [
    { id: 'Cyberpunk Matrix', label: 'Matrix Cyberpunk', color: '#00ff66' },
    { id: 'Anime Digital', label: 'Anime Digital', color: '#38bdf8' },
    { id: 'Hiperrealista 8K', label: 'Hiperrealista 8K', color: '#f59e0b' },
    { id: '3D Octane Render', label: '3D Render', color: '#a855f7' },
    { id: 'Retro Synthwave', label: 'Synthwave', color: '#ec4899' },
  ];

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    setIsGenerating(true);
    setError(null);
    setResultText(null);
    try {
      const response = await fetch('/api/seta/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'imagine',
          message: `Genera una dirección de arte detallada en español y un prompt visual optimizado para: "${trimmed}". Estilo visual solicitado: ${selectedStyle}. Incluye composición, iluminación, paleta de colores y atmósfera. No inventes enlaces de imágenes.`,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'No se pudo consultar el servidor de §ETA ★.');
      }
      setResultText(String(data?.reply || '').trim() || 'El servidor no devolvió contenido.');
      setResultMeta({
        style: selectedStyle,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al conectar con el servidor de §ETA ★.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPrompt = () => {
    const textToCopy = resultText || (prompt.trim() ? `/imagine ${prompt.trim()} --style ${selectedStyle}` : '');
    if (!textToCopy) return;
    navigator.clipboard?.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareToWhatsApp = () => {
    if (!onSendToWhatsApp) return;
    const text = resultText || prompt.trim();
    if (!text) return;
    onSendToWhatsApp(text, '');
    setShared(true);
    setTimeout(() => setShared(false), 2500);
  };

  const handleSendPromptToChat = () => {
    if (!onSendToChat || !prompt.trim()) return;
    onSendToChat(prompt.trim(), '', selectedStyle);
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
              Dirección visual y prompts reales generados por el servidor §ETA ★ (sin renders simulados)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyPrompt}
          disabled={!resultText && !prompt.trim()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-emerald-500/50 text-xs font-mono text-neutral-300 hover:text-white transition-all cursor-pointer disabled:opacity-40"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Layers className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copiado' : resultText ? 'Copiar resultado' : 'Copiar prompt'}</span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Real server response output */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="min-h-[300px] rounded-xl border border-emerald-500/35 bg-[#050b07] p-5 flex flex-col justify-between gap-4">
            {isGenerating ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center py-12">
                <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
                <span className="text-xs font-mono text-emerald-300">
                  Consultando servidor §ETA ★ para generar la dirección visual...
                </span>
              </div>
            ) : error ? (
              <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/45 text-xs text-rose-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-rose-100 mb-0.5">Error al generar</div>
                  <div>{error}</div>
                </div>
              </div>
            ) : resultText ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-300 border-b border-emerald-500/20 pb-2">
                  <span>Concepto visual · {resultMeta?.style}</span>
                  <span className="text-neutral-400">{resultMeta?.timestamp}</span>
                </div>
                <div className="text-sm text-neutral-100 whitespace-pre-wrap leading-relaxed">
                  {resultText}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-2.5">
                <Wand2 className="w-10 h-10 text-emerald-500/60" />
                <div className="text-sm font-bold text-white">Sin concepto generado aún</div>
                <p className="text-xs text-neutral-400 max-w-sm">
                  Escribe una escena y pulsa &ldquo;Generar concepto visual&rdquo;. Este módulo no
                  crea imágenes falsas ni simula renders: devuelve un prompt real desde el servidor.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-neutral-800 text-xs">
              {onSendToChat && (
                <button
                  type="button"
                  onClick={handleSendPromptToChat}
                  disabled={!prompt.trim()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 transition-colors cursor-pointer disabled:opacity-40"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Enviar al chat</span>
                </button>
              )}

              {onSendToWhatsApp && (
                <button
                  type="button"
                  onClick={handleShareToWhatsApp}
                  disabled={!resultText && !prompt.trim()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/50 hover:bg-emerald-900 text-emerald-300 font-medium transition-colors cursor-pointer disabled:opacity-40"
                >
                  {shared ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{shared ? 'Enviado' : 'Compartir texto'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Prompt Input & Styles */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1.5">
              Describe la escena que deseas diseñar:
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="w-full px-3 py-2.5 rounded-xl bg-neutral-900/90 border border-neutral-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-100 placeholder-neutral-500 font-sans resize-none"
              placeholder="Describe sujeto, entorno, iluminación y ambiente..."
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1.5">
              Estilo Visual:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {styles.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setSelectedStyle(style.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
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

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-black font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,102,0.4)] transition-all cursor-pointer disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin text-black" />
            ) : (
              <Sparkles className="w-4 h-4 text-black" />
            )}
            <span>Generar concepto visual</span>
          </button>
        </div>
      </div>
    </div>
  );
};
