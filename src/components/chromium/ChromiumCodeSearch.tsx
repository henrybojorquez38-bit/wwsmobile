import React, { useState } from 'react';
import {
  Search,
  Folder,
  FileCode,
  ChevronRight,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Copy,
  Check,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Layers,
} from 'lucide-react';

interface ChromiumCodeSearchProps {
  onAskSeta?: (snippet: string) => void;
}

export const ChromiumCodeSearch: React.FC<ChromiumCodeSearchProps> = ({ onAskSeta }) => {
  const [activeFile, setActiveFile] = useState<'IntentHandler.java' | 'SXcanerRouter.java'>('IntentHandler.java');
  const [searchTerm, setSearchTerm] = useState('WhatsApp');
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  // IntentHandler.java matches
  const intentHandlerMatches = [
    {
      line: 115,
      content: 'public static final String PACKAGE_WHATSAPP = "com.whatsapp";',
      note: 'Constante oficial de paquete Android para WhatsApp',
    },
    {
      line: 116,
      content: 'public static final String EXTRA_WHATSAPP_PAYLOAD = "com.whatsapp.extra.PAYLOAD";',
      note: 'Payload de datos compartidos hacia WhatsApp',
    },
    {
      line: 480,
      content: 'public static final String WHATSAPP_INTENT_SCHEME = "whatsapp";',
      note: 'Esquema de URI directo (whatsapp://send)',
    },
    {
      line: 892,
      content: 'public static boolean isWhatsAppIntent(@Nullable Intent intent) {',
      note: 'Método validador de origen y destino del Intent',
    },
    {
      line: 905,
      content: 'RecordHistogram.recordBooleanHistogram("Android.Intent.DispatchedToWhatsApp", true);',
      note: 'Métrica UMA de Chromium al abrir WhatsApp',
    },
    {
      line: 1240,
      content: 'if (PACKAGE_WHATSAPP.equals(intent.getPackage())) { sanitizeWhatsAppIntent(intent); }',
      note: 'Filtro de seguridad contra secuestro de intenciones',
    },
  ];

  // SXcanerRouter.java matches (Sistemobile DC · wwsmobile sxcaner)
  const sxcanerMatches = [
    {
      line: 7,
      content: '@SistemobileModule("sxcaner::core")',
      note: 'Anotación de módulo central en Sistemobile DC',
    },
    {
      line: 16,
      content: 'public static boolean isMessagingDeepLink(String uri) {',
      note: 'Validador de enlaces directos de mensajería',
    },
    {
      line: 18,
      content: 'return normalized.startsWith("whatsapp://") || normalized.startsWith("https://wa.me/");',
      note: 'Detección estricta de esquemas oficiales de WhatsApp y wa.me',
    },
    {
      line: 22,
      content: 'public static String dispatchSafe(String uri, String channel) {',
      note: 'Punto de entrada de despacho seguro con canal',
    },
    {
      line: 23,
      content: 'if (!GadraelOriginGuard.isTrusted(uri)) { return "SANITIZED_BY_GADRAEL"; }',
      note: 'Filtro GadraelOriginGuard contra orígenes no confiables',
    },
    {
      line: 26,
      content: 'return MinomusVerifier.seal(uri, channel);',
      note: 'Sello criptográfico MinomusVerifier antes de lanzar la intención',
    },
  ];

  const activeMatches = activeFile === 'IntentHandler.java' ? intentHandlerMatches : sxcanerMatches;

  const handleNextMatch = () => {
    setCurrentMatchIndex((prev) => (prev + 1) % activeMatches.length);
  };

  const handlePrevMatch = () => {
    setCurrentMatchIndex((prev) => (prev - 1 + activeMatches.length) % activeMatches.length);
  };

  const handleCopyCode = () => {
    const code = activeMatches[currentMatchIndex].content;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConsultWithSeta = () => {
    if (onAskSeta) {
      const match = activeMatches[currentMatchIndex];
      onAskSeta(
        `Analizar la línea ${match.line} de ${activeFile}:\n\`${match.content}\`\n\n¿Cuál es su función de seguridad y validación al interactuar con WhatsApp y wa.me?`
      );
    }
  };

  // Chromium Android Folders
  const folders = [
    'about_settings', 'accessibility', 'actor', 'announcement', 'app',
    'appearance', 'autofill', 'background_sync', 'background_task_scheduler',
    'backup', 'banners', 'base', 'bookmarks', 'bookmarkswidget', 'bottombar',
    'browserservices', 'browsing_data', 'chrome_item_picker', 'common',
    'complex_tasks', 'compositor', 'contacts_picker', 'content_capture',
    'contextmenu', 'contextualsearch', 'crash', 'customtabs', 'datareduction',
    'desktop_site', 'device_dialog', 'device_lock', 'devtools', 'display_cutout',
  ];

  const files = [
    'IntentHandler.java',
    'SXcanerRouter.java',
    'ActivityTabProvider.java',
    'ActivityUtils.java',
    'AppHooks.java',
    'AutofillOptionsLauncher.java',
    'BrowserExitReasonTracker.java',
    'ChromeActionModeHandler.java',
    'ChromeActivitySessionTracker.java',
  ];

  return (
    <div className="w-full max-w-6xl mx-auto rounded-2xl border border-emerald-500/30 bg-neutral-950/85 backdrop-blur-2xl shadow-2xl overflow-hidden font-sans text-neutral-200">
      {/* Official Notice Banner */}
      <div className="bg-amber-950/70 border-b border-amber-500/40 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-amber-200 font-sans">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Aviso:</strong> Implementación de inicio de sesión con Google para búsqueda de código de Chromium y enlaces de mensajería Sistemobile DC (SXcaner).{' '}
            <a
              href="https://issues.chromium.org/457696388"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-white font-medium"
            >
              Informe #457696388
            </a>
          </span>
        </div>
      </div>

      {/* Code Search Top Bar */}
      <div className="p-4 bg-neutral-900/90 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-2 text-neutral-400">
          <span className="text-emerald-400 font-bold">
            {activeFile === 'IntentHandler.java' ? 'chromium/src/main' : 'sistemobile.dc.sxcaner'}
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-white">
            {activeFile === 'IntentHandler.java' ? 'chrome/android/.../browser/IntentHandler.java' : 'SXcanerRouter.java'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar en código..."
              className="pl-9 pr-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-700 text-white text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-neutral-950 px-2.5 py-1.5 rounded-lg border border-neutral-800">
            <span className="text-emerald-400 font-bold">
              {currentMatchIndex + 1} de {activeMatches.length} coincidencias
            </span>
            <div className="flex items-center gap-1 ml-1">
              <button
                onClick={handlePrevMatch}
                className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white cursor-pointer"
                title="Coincidencia anterior"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleNextMatch}
                className="p-1 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white cursor-pointer"
                title="Siguiente coincidencia"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split View: Tree + Code */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[480px]">
        {/* Left: Android Tree */}
        <div className="md:col-span-3 border-r border-neutral-800/80 bg-neutral-950/80 p-3 overflow-y-auto max-h-[640px] text-xs font-mono">
          <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Folder className="w-3.5 h-3.5 text-emerald-400" />
            <span>Módulos de Código</span>
          </div>

          <div className="space-y-1">
            {files.map((file) => {
              const isSelected = file === activeFile;
              const isSxcaner = file === 'SXcanerRouter.java';
              return (
                <div
                  key={file}
                  onClick={() => {
                    if (file === 'IntentHandler.java' || file === 'SXcanerRouter.java') {
                      setActiveFile(file);
                      setCurrentMatchIndex(0);
                    }
                  }}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 font-bold shadow-sm'
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                  }`}
                >
                  <FileCode className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400' : 'text-neutral-500'}`} />
                  <span className="truncate">
                    {file} {isSxcaner && <span className="text-[10px] text-emerald-400 font-normal">(DC)</span>}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-4 mb-2">
            Módulos Chromium Android ({folders.length})
          </div>
          <div className="space-y-0.5 opacity-70">
            {folders.slice(0, 10).map((f) => (
              <div key={f} className="flex items-center gap-2 px-2 py-1 text-neutral-500 hover:text-neutral-300 truncate">
                <Folder className="w-3 h-3 text-neutral-600" />
                <span className="truncate">{f}</span>
              </div>
            ))}
            <div className="px-2 py-1 text-[10px] text-neutral-600 italic">+20 módulos más...</div>
          </div>
        </div>

        {/* Right: Code Viewer & Match Inspector */}
        <div className="md:col-span-9 flex flex-col bg-[#050b07]">
          {/* Active Match Banner & §ETA ★ Quick Action */}
          <div className="px-4 py-2.5 bg-neutral-900/90 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/40 font-mono font-bold">
                Línea {activeMatches[currentMatchIndex].line}
              </span>
              <span className="text-neutral-300 font-medium">
                {activeMatches[currentMatchIndex].note}
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>

              <button
                onClick={handleConsultWithSeta}
                className="flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-black font-bold transition-all shadow-[0_0_12px_rgba(0,255,102,0.3)] cursor-pointer"
                title="Analizar esta línea con §ETA ★"
              >
                <Sparkles className="w-3.5 h-3.5 text-black" />
                <span>Analizar con §ETA ★</span>
              </button>
            </div>
          </div>

          {/* Java Code View */}
          <div className="flex-1 p-4 overflow-x-auto text-xs font-mono leading-relaxed bg-[#050b07]">
            <div className="text-neutral-500 pb-2 border-b border-neutral-900 mb-2">
              {activeFile === 'IntentHandler.java' ? (
                <>
                  // Copyright 2015 Los autores de Chromium. Licencia BSD.
                  <br />
                  package org.chromium.chrome.browser;
                </>
              ) : (
                <>
                  // Ecosistema Sistemobile DC · wwsmobile sxcaner
                  <br />
                  // Módulo principal de validación y despacho SXcaner
                  <br />
                  package sistemobile.dc.sxcaner;
                </>
              )}
            </div>

            <div className="space-y-1">
              {activeMatches.map((m, idx) => {
                const isSelected = idx === currentMatchIndex;
                return (
                  <div
                    key={idx}
                    onClick={() => setCurrentMatchIndex(idx)}
                    className={`flex items-start gap-4 p-2 rounded cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-950/60 border-l-4 border-emerald-400 shadow-[0_0_10px_rgba(0,255,102,0.15)]'
                        : 'hover:bg-neutral-900/60'
                    }`}
                  >
                    <span className="w-12 text-right text-neutral-500 select-none font-mono tabular-nums shrink-0">
                      {m.line}
                    </span>
                    <div className="flex-1 overflow-x-auto">
                      <code className={isSelected ? 'text-emerald-300 font-bold' : 'text-neutral-300'}>
                        {m.content}
                      </code>
                      <div className="text-[11px] text-neutral-500 mt-0.5">
                        // Match #{idx + 1}: {m.note}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Extra file info */}
            <div className="mt-6 pt-4 border-t border-neutral-900 text-neutral-500 text-[11px]">
              {activeFile === 'IntentHandler.java' ? (
                <>
                  <div>// ... 2097 líneas totales en IntentHandler.java</div>
                  <div>// Verificado para Android 14/15 con aislamiento seguro hacia com.whatsapp</div>
                </>
              ) : (
                <>
                  <div>// Integrado con GadraelOriginGuard, GametaGiaContext, MinomusVerifier y MsnCorreoDigitalBridge</div>
                  <div>// Despacho seguro verificado hacia canal mensajeria.directa</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
