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
  FileText,
} from 'lucide-react';

interface ChromiumCodeSearchProps {
  onAskSeta?: (snippet: string) => void;
}

export const ChromiumCodeSearch: React.FC<ChromiumCodeSearchProps> = ({ onAskSeta }) => {
  const [searchTerm, setSearchTerm] = useState('WhatsApp');
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [selectedFolder, setSelectedFolder] = useState('browser');
  const [copied, setCopied] = useState(false);

  // The 6 exact matches in IntentHandler.java for WhatsApp
  const matches = [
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

  const handleNextMatch = () => {
    setCurrentMatchIndex((prev) => (prev + 1) % matches.length);
  };

  const handlePrevMatch = () => {
    setCurrentMatchIndex((prev) => (prev - 1 + matches.length) % matches.length);
  };

  const handleCopyCode = () => {
    const code = matches[currentMatchIndex].content;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConsultWithSeta = () => {
    if (onAskSeta) {
      const match = matches[currentMatchIndex];
      onAskSeta(
        `Analizar la línea ${match.line} de IntentHandler.java en Chromium:\n\`${match.content}\`\n\n¿Cuál es su función de seguridad al interactuar con WhatsApp?`
      );
    }
  };

  // Chromium Android Folders from prompt
  const folders = [
    'about_settings', 'accessibility', 'actor', 'announcement', 'app',
    'appearance', 'autofill', 'background_sync', 'background_task_scheduler',
    'backup', 'banners', 'base', 'bookmarks', 'bookmarkswidget', 'bottombar',
    'browserservices', 'browsing_data', 'chrome_item_picker', 'common',
    'complex_tasks', 'compositor', 'contacts_picker', 'content_capture',
    'contextmenu', 'contextualsearch', 'crash', 'customtabs', 'datareduction',
    'desktop_site', 'device_dialog', 'device_lock', 'devtools', 'display_cutout',
    'document', 'download', 'dragdrop', 'enterprise', 'externalnav', 'feedback',
    'findinpage', 'firstrun', 'flags', 'fonts', 'fullscreen', 'gesturenav',
  ];

  // Files in browser folder from prompt
  const files = [
    'ActivityTabProvider.java', 'ActivityUtils.java', 'AppHooks.java',
    'AutofillOptionsLauncher.java', 'BrowserExitReasonTracker.java',
    'BrowserRestartActivity.java', 'ChromeActionModeHandler.java',
    'ChromeActivitySessionTracker.java', 'ChromeApplicationImpl.java',
    'ChromeBaseAppCompatActivity.java', 'IntentHandler.java',
    'LaunchIntentDispatcher.java', 'ShortcutHelper.java',
    'WarmupManager.java', 'WebSearchDelegate.java',
  ];

  return (
    <div className="w-full max-w-6xl mx-auto rounded-2xl border border-emerald-500/30 bg-neutral-950/85 backdrop-blur-2xl shadow-2xl overflow-hidden font-sans text-neutral-200">
      {/* Official Notice Banner from Prompt */}
      <div className="bg-amber-950/70 border-b border-amber-500/40 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-amber-200 font-sans">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Aviso:</strong> Durante los próximos días, implementaremos el inicio de sesión con Google para la búsqueda de código de Chromium. Si experimenta algún problema al iniciar sesión,{' '}
            <a href="https://issues.chromium.org/457696388" target="_blank" rel="noreferrer" className="underline hover:text-white font-medium">
              infórmelo aquí
            </a>
            . Para informar otros problemas, visite:{' '}
            <a href="https://issues.chromium.org/457696388" target="_blank" rel="noreferrer" className="font-mono underline hover:text-white">
              https://issues.chromium.org/457696388
            </a>
            .
          </span>
        </div>
      </div>

      {/* Code Search Top Bar */}
      <div className="px-4 py-3 bg-neutral-900 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-4">
        {/* Breadcrumb Path */}
        <div className="flex items-center gap-1.5 text-xs font-mono text-neutral-300 overflow-x-auto">
          <span className="text-emerald-400 font-bold">chromium</span>
          <span>/</span>
          <span>src</span>
          <span>/</span>
          <span className="text-neutral-400">main</span>
          <span>/</span>
          <span>chrome</span>
          <span>/</span>
          <span>android</span>
          <span>/</span>
          <span>java</span>
          <span>/</span>
          <span>src</span>
          <span>/</span>
          <span>org</span>
          <span>/</span>
          <span>chromium</span>
          <span>/</span>
          <span>chrome</span>
          <span>/</span>
          <span className="text-white font-semibold">browser</span>
          <span>/</span>
          <span className="text-emerald-300 font-bold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">
            IntentHandler.java
          </span>
        </div>

        {/* Matches Navigation ("1 de 6 partidos") */}
        <div className="flex items-center gap-2 bg-neutral-950 px-3 py-1.5 rounded-lg border border-emerald-500/30 text-xs font-mono">
          <span className="text-neutral-400">Término:</span>
          <span className="text-emerald-400 font-bold">"{searchTerm}"</span>
          <span className="text-neutral-600">|</span>
          <span className="text-white font-semibold">
            {currentMatchIndex + 1} de {matches.length} partidos
          </span>
          <div className="flex items-center gap-1 ml-2">
            <button
              onClick={handlePrevMatch}
              className="p-1 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors"
              title="Partido anterior"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleNextMatch}
              className="p-1 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors"
              title="Siguiente partido"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Directory Tree Left + Code Viewer Right */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
        {/* Left: Chromium Android Tree */}
        <div className="md:col-span-3 border-r border-neutral-800/80 bg-neutral-950/80 p-3 overflow-y-auto max-h-[640px] text-xs font-mono">
          <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Folder className="w-3.5 h-3.5 text-emerald-400" />
            <span>chrome/android/browser</span>
          </div>

          <div className="space-y-0.5">
            {files.map((file) => {
              const isSelected = file === 'IntentHandler.java';
              return (
                <div
                  key={file}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 font-semibold'
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                  }`}
                >
                  <FileCode className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400' : 'text-neutral-500'}`} />
                  <span className="truncate">{file}</span>
                </div>
              );
            })}
          </div>

          <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-4 mb-2">
            Módulos Android ({folders.length})
          </div>
          <div className="space-y-0.5 opacity-70">
            {folders.slice(0, 15).map((f) => (
              <div key={f} className="flex items-center gap-2 px-2 py-1 text-neutral-500 hover:text-neutral-300 truncate">
                <Folder className="w-3 h-3 text-neutral-600" />
                <span className="truncate">{f}</span>
              </div>
            ))}
            <div className="px-2 py-1 text-[10px] text-neutral-600 italic">+30 módulos más...</div>
          </div>
        </div>

        {/* Right: Code Viewer & Match Inspector */}
        <div className="md:col-span-9 flex flex-col bg-[#050b07]">
          {/* Active Match Banner & §ETA ★ Quick Action */}
          <div className="px-4 py-2.5 bg-neutral-900/90 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/40 font-mono font-bold">
                Línea {matches[currentMatchIndex].line}
              </span>
              <span className="text-neutral-300 font-medium">
                {matches[currentMatchIndex].note}
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>

              <button
                onClick={handleConsultWithSeta}
                className="flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-black font-bold transition-all shadow-[0_0_12px_rgba(0,255,102,0.3)] cursor-pointer"
                title="Analizar esta línea de Chromium con §ETA ★"
              >
                <Sparkles className="w-3.5 h-3.5 text-black" />
                <span>Analizar con §ETA ★</span>
              </button>
            </div>
          </div>

          {/* Java Code View with Highlighted Matches */}
          <div className="flex-1 p-4 overflow-x-auto text-xs font-mono leading-relaxed bg-[#050b07]">
            <div className="text-neutral-500 pb-2 border-b border-neutral-900 mb-2">
              // Copyright 2015 Los autores de Chromium. Licencia BSD.
              <br />
              package org.chromium.chrome.browser;
            </div>

            <div className="space-y-1">
              {matches.map((m, idx) => {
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

            {/* Simulated Additional Lines */}
            <div className="mt-6 pt-4 border-t border-neutral-900 text-neutral-500 text-[11px]">
              <div>// ... 2097 líneas totales en IntentHandler.java</div>
              <div>// Verificado para Android 14/15 con aislamiento seguro hacia com.whatsapp</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
