import React, { useState } from 'react';
import { Search, Globe, ExternalLink, ArrowRight, Sparkles, AlertCircle, Server } from 'lucide-react';
import { GroundingSource, IdentityConfig, MemoryEntry, SoulDirective } from '../../types';

interface SetaSearchStudioProps {
  aiHandle?: string;
  soul?: SoulDirective[];
  memory?: MemoryEntry[];
  identity?: IdentityConfig;
}

export const SetaSearchStudio: React.FC<SetaSearchStudioProps> = ({
  aiHandle,
  soul,
  memory,
  identity,
}) => {
  const [query, setQuery] = useState('Últimas noticias sobre Android Chromium IntentHandler y WhatsApp');
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [results, setResults] = useState<{
    summary: string;
    sources: GroundingSource[];
    serverTag: string;
  }>({
    summary:
      'Conecta tu consulta con la búsqueda web externa en tiempo real a través del servidor inteligente de sistemobile. Escribe cualquier tema actual, código o noticia para obtener resultados verificados directamente de la web.',
    sources: [
      {
        title: 'Sistemobile — Red Social Artificial y Servidor Inteligente',
        url: 'https://sistemobile.ai.studio/',
        domain: 'sistemobile.ai.studio',
      },
      {
        title: 'msncorreodigital — Registro y Ecosistema de Cuentas',
        url: 'https://msn-correodigital.ai.studio/',
        domain: 'msn-correodigital.ai.studio',
      },
      {
        title: 'Chromium Source Code Search - IntentHandler.java',
        url: 'https://source.chromium.org/chromium/src/main/chrome/android/java/src/org/chromium/chrome/browser/IntentHandler.java',
        domain: 'source.chromium.org',
      },
    ],
    serverTag: 'listo para consulta en vivo',
  });

  const handleSearch = async () => {
    if (!query.trim() || isSearching) return;
    setIsSearching(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/seta/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query.trim(),
          aiHandle,
          soul,
          memory,
          identity,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo realizar la búsqueda web externa.');
      }

      setResults({
        summary: data.summary,
        sources: Array.isArray(data.sources) ? data.sources : [],
        serverTag: `en vivo · ${data.server || 'googleSearch'}`,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error conectando con el servidor inteligente de búsqueda web.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="bg-neutral-950/85 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-neutral-200">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-500/20 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Globe className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Búsqueda Web Externa en Tiempo Real</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/30">
                /search
              </span>
            </h3>
            <p className="text-xs text-neutral-400">
              Conectada al servidor inteligente sistemobile con fuentes externas en vivo
            </p>
          </div>
        </div>

        <div className="text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
          <Server className="w-3.5 h-3.5 text-emerald-400" />
          <span>{results.serverTag}</span>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Busca cualquier tema en la web externa en tiempo real..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-900/90 border border-neutral-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-100 placeholder-neutral-500 font-sans"
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={isSearching || !query.trim()}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(0,255,102,0.3)] disabled:opacity-50 cursor-pointer"
        >
          {isSearching ? <Sparkles className="w-4 h-4 animate-spin text-black" /> : <ArrowRight className="w-4 h-4 text-black" />}
          <span>{isSearching ? 'Buscando...' : 'Buscar en la Web'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Results Container */}
      <div className="space-y-4">
        {/* Summary Card */}
        <div className="p-4 rounded-xl bg-neutral-900/70 border border-emerald-500/20">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Respuesta en Tiempo Real</span>
          </div>
          <div className="text-sm text-neutral-200 leading-relaxed font-sans whitespace-pre-wrap">
            {results.summary}
          </div>
        </div>

        {/* Source Citations */}
        <div>
          <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider mb-2">
            Fuentes Web Externas Verificadas ({results.sources.length})
          </div>
          {results.sources.length === 0 ? (
            <div className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-800 text-xs text-neutral-400">
              No se devolvieron enlaces externos adicionales para esta consulta.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {results.sources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-lg bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-800 hover:border-emerald-500/40 transition-all group flex flex-col justify-between"
                >
                  <div className="text-xs font-medium text-neutral-200 group-hover:text-emerald-300 line-clamp-2">
                    {source.title}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-neutral-500 group-hover:text-emerald-400">
                    <span className="truncate">{source.domain}</span>
                    <ExternalLink className="w-3 h-3 shrink-0 ml-1" />
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
