import React, { useState } from 'react';
import { Play, ShieldCheck, Terminal, Copy, Check, Sparkles, AlertCircle } from 'lucide-react';

interface IntentStudioProps {
  onAskSeta?: (prompt: string) => void;
}

export const IntentStudio: React.FC<IntentStudioProps> = ({ onAskSeta }) => {
  const [targetPackage, setTargetPackage] = useState('com.whatsapp');
  const [action, setAction] = useState('android.intent.action.VIEW');
  const [dataUri, setDataUri] = useState('https://wa.me/525512345678?text=Hola%20desde%20Chromium');
  const [flagNewTask, setFlagNewTask] = useState(true);
  const [flagClearTop, setFlagClearTop] = useState(true);
  const [copied, setCopied] = useState(false);
  const [dispatchLogs, setDispatchLogs] = useState<string[]>([
    '[INIT] IntentStudio cargado con parámetros de Chromium IntentHandler.java',
    '[READY] Destino configurado a com.whatsapp con sanitización de URI activa',
  ]);

  const adbCommand = `adb shell am start -a ${action} -d "${dataUri}" -p ${targetPackage}`;

  const handleCopyAdb = () => {
    navigator.clipboard.writeText(adbCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulateDispatch = () => {
    const timestamp = new Date().toLocaleTimeString();
    const isSafe = dataUri.startsWith('https://wa.me') || dataUri.startsWith('whatsapp://');
    const logs = [
      `[${timestamp}] Analizando intención con IntentHandler.java...`,
      `[${timestamp}] ACTION: ${action}`,
      `[${timestamp}] PACKAGE: ${targetPackage} (${targetPackage === 'com.whatsapp' ? 'VALIDADO OFICIAL' : 'TERCERO'})`,
      `[${timestamp}] URI SANITIZATION: ${isSafe ? 'APROBADA (Esquema seguro)' : 'ADVERTENCIA (Esquema desconocido)'}`,
      `[${timestamp}] DISPATCH STATUS: ${isSafe ? '200 OK -> com.whatsapp lanzado con éxito' : 'BLOQUEADO por seguridad de Chromium'}`,
    ];
    setDispatchLogs((prev) => [...prev, ...logs]);
  };

  return (
    <div className="w-full max-w-6xl mx-auto rounded-2xl border border-emerald-500/30 bg-neutral-950/85 backdrop-blur-2xl shadow-2xl p-6 font-sans text-neutral-200">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-emerald-500/20 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Terminal className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Android Intent Debugger &amp; Sanitizer</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                IntentHandler.java
              </span>
            </h3>
            <p className="text-xs text-neutral-400">
              Simulador interactivo del flujo de intenciones en Android para WhatsApp
            </p>
          </div>
        </div>

        {onAskSeta && (
          <button
            onClick={() => onAskSeta('¿Cómo auditar la seguridad de un Intent en Android para evitar vulnerabilidades de Intent Redirection?')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs transition-colors shadow-[0_0_12px_rgba(0,255,102,0.3)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-black" />
            <span>Auditar con §ETA ★</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-6 space-y-4 text-xs font-mono">
          <div>
            <label className="block text-neutral-400 mb-1">Target Package (Package Visibility):</label>
            <input
              type="text"
              value={targetPackage}
              onChange={(e) => setTargetPackage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-emerald-300 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-neutral-400 mb-1">Intent Action:</label>
            <input
              type="text"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-neutral-400 mb-1">Data URI (Click-to-Chat):</label>
            <input
              type="text"
              value={dataUri}
              onChange={(e) => setDataUri(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Flags */}
          <div className="flex gap-4 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
              <input
                type="checkbox"
                checked={flagNewTask}
                onChange={(e) => setFlagNewTask(e.target.checked)}
                className="rounded accent-emerald-500"
              />
              <span>FLAG_ACTIVITY_NEW_TASK</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
              <input
                type="checkbox"
                checked={flagClearTop}
                onChange={(e) => setFlagClearTop(e.target.checked)}
                className="rounded accent-emerald-500"
              />
              <span>FLAG_ACTIVITY_CLEAR_TOP</span>
            </label>
          </div>

          {/* ADB Shell Command Generator */}
          <div className="p-3 rounded-lg bg-neutral-900/90 border border-neutral-800">
            <div className="flex items-center justify-between text-neutral-400 mb-1.5">
              <span>Comando ADB Shell equivalente:</span>
              <button
                onClick={handleCopyAdb}
                className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
            <code className="text-[11px] text-emerald-300 break-all">{adbCommand}</code>
          </div>

          <button
            onClick={handleSimulateDispatch}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,102,0.3)] transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 text-black" />
            <span>Simular Despacho de Intención</span>
          </button>
        </div>

        {/* Dispatch Console Log */}
        <div className="lg:col-span-6 flex flex-col rounded-xl overflow-hidden border border-emerald-500/30 bg-[#050b07] shadow-inner text-xs font-mono">
          <div className="px-4 py-2 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Log de Seguridad de Chromium</span>
            </div>
            <button
              onClick={() => setDispatchLogs([])}
              className="text-[11px] text-neutral-500 hover:text-neutral-300"
            >
              Limpiar
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-1.5 max-h-[340px]">
            {dispatchLogs.map((log, idx) => (
              <div
                key={idx}
                className={`leading-relaxed ${
                  log.includes('OK')
                    ? 'text-emerald-400 font-bold'
                    : log.includes('BLOQUEADO') || log.includes('ADVERTENCIA')
                    ? 'text-amber-400'
                    : 'text-neutral-400'
                }`}
              >
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
