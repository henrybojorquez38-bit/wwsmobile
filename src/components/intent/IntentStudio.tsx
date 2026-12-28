import React, { useState } from 'react';
import {
  Play,
  ShieldCheck,
  Terminal,
  Copy,
  Check,
  Sparkles,
  ExternalLink,
  Code2,
  ShieldAlert,
  Layers,
} from 'lucide-react';

interface IntentStudioProps {
  onAskSeta?: (prompt: string) => void;
}

const OFFICIAL_SXCANER_URI =
  'https://wa.me/?text=Hola!%20Te%20comparto%20el%20dise%C3%B1o%20de%20*wwsmobile%20sxcaner*%20creado%20en%20*Sistemobile%20DC*%20y%20*SXcaner*%3A%20una%20interfaz%20oscura%20estilo%20Matrix%20con%20asistencia%20*Gameta%2FGIA*%2C%20mensajer%C3%ADa%20*MSN%20Correo%20Digital*%20y%20enlaces%20directos%20wa.me.%0A%0APuedes%20explorar%20el%20proyecto%20y%20enviarme%20tu%20respuesta%20por%20aqu%C3%AD.%0A%0APortal%3A%20https%3A%2F%2Fwwsmobile.ai.studio';

export const IntentStudio: React.FC<IntentStudioProps> = ({ onAskSeta }) => {
  const [engineMode, setEngineMode] = useState<'sxcaner' | 'chromium'>('sxcaner');

  // SXcanerRouter state
  const [sxAction, setSxAction] = useState('sxcaner.intent.action.OPEN_CHAT');
  const [sxChannel, setSxChannel] = useState('mensajeria.directa');
  const [sxUri, setSxUri] = useState(OFFICIAL_SXCANER_URI);

  // Chromium IntentHandler state
  const [targetPackage, setTargetPackage] = useState('com.whatsapp');
  const [chromiumAction, setChromiumAction] = useState('android.intent.action.VIEW');
  const [chromiumUri, setChromiumUri] = useState(
    'https://wa.me/525512345678?text=Hola%20desde%20Chromium'
  );
  const [flagNewTask, setFlagNewTask] = useState(true);
  const [flagClearTop, setFlagClearTop] = useState(true);

  const [copiedCli, setCopiedCli] = useState(false);
  const [dispatchLogs, setDispatchLogs] = useState<string[]>([
    '[INIT] SXcanerRouter cargado (sistemobile.dc.sxcaner.SXcanerRouter)',
    '[READY] GadraelOriginGuard y MinomusVerifier activos en canal mensajeria.directa',
    '[STANDBY] Evaluando isMessagingDeepLink() para esquema whatsapp:// y https://wa.me/',
  ]);

  // Real-time deep link evaluation method equivalent to SXcanerRouter.isMessagingDeepLink()
  const isSxUriDeepLink = (uri: string): boolean => {
    if (!uri) return false;
    const normalized = uri.trim().toLowerCase();
    return normalized.startsWith('whatsapp://') || normalized.startsWith('https://wa.me/');
  };

  const sxCliCommand = `sxcaner-cli dispatch --action ${sxAction} --uri "${sxUri}" --canal ${sxChannel}`;
  const adbCommand = `adb shell am start -a ${chromiumAction} -d "${chromiumUri}" -p ${targetPackage}`;

  const handleCopyCommand = () => {
    const cmd = engineMode === 'sxcaner' ? sxCliCommand : adbCommand;
    navigator.clipboard.writeText(cmd);
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 2000);
  };

  const handleSimulateDispatch = () => {
    const timestamp = new Date().toLocaleTimeString();

    if (engineMode === 'sxcaner') {
      const isValid = isSxUriDeepLink(sxUri);
      const isTrusted = isValid && (sxUri.includes('wa.me') || sxUri.includes('whatsapp://'));
      const newLogs = [
        `[${timestamp}] [SXcanerRouter] Evaluando solicitud saliente: action=${sxAction}`,
        `[${timestamp}] [SXcanerRouter] URI recibida: ${sxUri}`,
        `[${timestamp}] [SXcanerRouter] Verificando isMessagingDeepLink(): enlaceValido=${isValid}, canal=${sxChannel}`,
        `[${timestamp}] [GadraelGuard] Sanitizando atributos internos de Sistemobile DC antes de abrir enlace externo (${
          isTrusted ? 'TRUSTED_ORIGIN' : 'SANITIZED_BY_GADRAEL'
        })`,
        `[${timestamp}] [MinomusVerifier] Sello de integridad aplicado: EXTRA_MINOMUS_SIGNATURE=sig_dc_minomus_${Date.now()}`,
        `[${timestamp}] [MsnBridge] Canal activo: dc.sistemobile.msn_correo_digital -> 200 OK`,
        `[${timestamp}] [SXcanerRouter] Despacho exitoso -> Lanzando canal ${sxChannel} hacia https://wwsmobile.ai.studio`,
      ];
      setDispatchLogs((prev) => [...prev, ...newLogs]);
    } else {
      const isSafe = chromiumUri.startsWith('https://wa.me') || chromiumUri.startsWith('whatsapp://');
      const logs = [
        `[${timestamp}] Analizando intención con IntentHandler.java...`,
        `[${timestamp}] ACTION: ${chromiumAction}`,
        `[${timestamp}] PACKAGE: ${targetPackage} (${
          targetPackage === 'com.whatsapp' ? 'VALIDADO OFICIAL' : 'TERCERO'
        })`,
        `[${timestamp}] URI SANITIZATION: ${
          isSafe ? 'APROBADA (Esquema seguro)' : 'ADVERTENCIA (Esquema desconocido)'
        }`,
        `[${timestamp}] DISPATCH STATUS: ${
          isSafe ? '200 OK -> com.whatsapp lanzado con éxito' : 'BLOQUEADO por seguridad de Chromium'
        }`,
      ];
      setDispatchLogs((prev) => [...prev, ...logs]);
    }
  };

  const currentUri = engineMode === 'sxcaner' ? sxUri : chromiumUri;
  const isDeepLinkValid = isSxUriDeepLink(currentUri);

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
              <span>Módulo de Validación y Despacho</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                {engineMode === 'sxcaner' ? 'SXcanerRouter · Sistemobile DC' : 'IntentHandler.java · Chromium'}
              </span>
            </h3>
            <p className="text-xs text-neutral-400">
              {engineMode === 'sxcaner'
                ? 'Ecosistema Sistemobile DC · wwsmobile sxcaner con GadraelOriginGuard y MinomusVerifier'
                : 'Simulador del flujo de intenciones en Android para WhatsApp en Chromium'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Engine Selector */}
          <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-xs font-mono">
            <button
              type="button"
              onClick={() => setEngineMode('sxcaner')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                engineMode === 'sxcaner'
                  ? 'bg-emerald-500 text-black font-bold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>SXcanerRouter</span>
            </button>
            <button
              type="button"
              onClick={() => setEngineMode('chromium')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                engineMode === 'chromium'
                  ? 'bg-emerald-500 text-black font-bold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Chromium</span>
            </button>
          </div>

          {onAskSeta && (
            <button
              onClick={() =>
                onAskSeta(
                  engineMode === 'sxcaner'
                    ? '¿Cómo funciona SXcanerRouter en Sistemobile DC para validar enlaces wa.me con GadraelOriginGuard y MinomusVerifier?'
                    : '¿Cómo auditar la seguridad de un Intent en Android para evitar vulnerabilidades de Intent Redirection?'
                )
              }
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs transition-colors shadow-[0_0_12px_rgba(0,255,102,0.3)] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-black" />
              <span>Consultar con §ETA ★</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-6 space-y-4 text-xs font-mono">
          {engineMode === 'sxcaner' ? (
            /* SXcanerRouter Mode */
            <>
              <div className="p-3 rounded-xl bg-neutral-900/90 border border-emerald-500/30 space-y-1">
                <div className="flex items-center justify-between text-neutral-400">
                  <span className="text-emerald-400 font-bold">@SistemobileModule("sxcaner::core")</span>
                  <span className="text-[10px] text-neutral-500">package sistemobile.dc.sxcaner</span>
                </div>
                <p className="text-[11px] text-neutral-300">
                  Valida y despacha enlaces de mensajería para wwsmobile sxcaner protegiendo el origen.
                </p>
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Action (SXcaner Action):</label>
                <input
                  type="text"
                  value={sxAction}
                  onChange={(e) => setSxAction(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-emerald-300 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Canal de despacho (--canal):</label>
                <input
                  type="text"
                  value={sxChannel}
                  onChange={(e) => setSxChannel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-neutral-400">Deep Link URI (--uri):</label>
                  <button
                    type="button"
                    onClick={() => setSxUri(OFFICIAL_SXCANER_URI)}
                    className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
                  >
                    Restablecer URI Oficial
                  </button>
                </div>
                <textarea
                  value={sxUri}
                  onChange={(e) => setSxUri(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none resize-none text-[11px]"
                />
              </div>

              {/* Real-time isMessagingDeepLink Validator Badge */}
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                  isDeepLinkValid
                    ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                    : 'bg-rose-950/60 border-rose-500 text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>isMessagingDeepLink(uri):</span>
                </div>
                <span className="font-bold">
                  {isDeepLinkValid ? 'VALIDADO (whatsapp:// o https://wa.me/)' : 'NO RECONOCIDO'}
                </span>
              </div>

              {/* CLI Command Generator */}
              <div className="p-3 rounded-lg bg-neutral-900/90 border border-neutral-800">
                <div className="flex items-center justify-between text-neutral-400 mb-1.5">
                  <span className="text-emerald-400 font-bold">Comando CLI (sxcaner-cli):</span>
                  <button
                    onClick={handleCopyCommand}
                    className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
                  >
                    {copiedCli ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCli ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
                <code className="text-[11px] text-emerald-300 break-all select-all block font-mono">
                  {sxCliCommand}
                </code>
              </div>
            </>
          ) : (
            /* Chromium Mode */
            <>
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
                  value={chromiumAction}
                  onChange={(e) => setChromiumAction(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Data URI (Click-to-Chat):</label>
                <input
                  type="text"
                  value={chromiumUri}
                  onChange={(e) => setChromiumUri(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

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

              <div className="p-3 rounded-lg bg-neutral-900/90 border border-neutral-800">
                <div className="flex items-center justify-between text-neutral-400 mb-1.5">
                  <span>Comando ADB Shell equivalente:</span>
                  <button
                    onClick={handleCopyCommand}
                    className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
                  >
                    {copiedCli ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCli ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
                <code className="text-[11px] text-emerald-300 break-all">{adbCommand}</code>
              </div>
            </>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleSimulateDispatch}
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,102,0.3)] transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 text-black" />
              <span>
                {engineMode === 'sxcaner' ? 'Despachar con SXcanerRouter' : 'Simular Despacho'}
              </span>
            </button>
          </div>
        </div>

        {/* Dispatch Console Log */}
        <div className="lg:col-span-6 flex flex-col rounded-xl overflow-hidden border border-emerald-500/30 bg-[#050b07] shadow-inner text-xs font-mono">
          <div className="px-4 py-2.5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {engineMode === 'sxcaner'
                  ? 'Consola de Despacho SXcaner · Sistemobile DC'
                  : 'Log de Seguridad de Chromium'}
              </span>
            </div>
            <button
              onClick={() => setDispatchLogs([])}
              className="text-[11px] text-neutral-500 hover:text-neutral-300 cursor-pointer"
            >
              Limpiar
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-1.5 max-h-[360px]">
            {dispatchLogs.map((log, idx) => (
              <div
                key={idx}
                className={`leading-relaxed ${
                  log.includes('OK') || log.includes('enlaceValido=true') || log.includes('exitoso')
                    ? 'text-emerald-400 font-bold'
                    : log.includes('BLOQUEADO') || log.includes('ADVERTENCIA')
                    ? 'text-amber-400'
                    : log.includes('Gadrael') || log.includes('Minomus')
                    ? 'text-purple-300'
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
