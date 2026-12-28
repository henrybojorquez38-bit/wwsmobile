import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Braces,
  Camera,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileText,
  FolderOpen,
  History,
  Image as ImageIcon,
  Laptop,
  Layers,
  MessageSquare,
  Pin,
  PinOff,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Scan,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_SOUL_MD,
  EyeAnalysisMode,
  GiaArtifactItem,
  GiaMemoryNote,
  GiaToolId,
  MuseHistoryItem,
  PrimaryGiaTab,
  SecondaryGiaPanel,
  extractPrimaryCodeBlock,
  sanitizeSvgMarkup,
  triggerTextDownload,
} from './giaTypes';

interface SecondaryPanelProps {
  activePanel: SecondaryGiaPanel;
  onClose: () => void;
  onSwitchTab: (tab: PrimaryGiaTab) => void;
  onSelectEyeMode: (mode: EyeAnalysisMode) => void;
  onSelectTool: (tool: GiaToolId) => void;
  // Inteligencia / Capabilities
  soulEnabled: boolean;
  onToggleSoulEnabled: (val: boolean) => void;
  memoryContextEnabled: boolean;
  onToggleMemoryContextEnabled: (val: boolean) => void;
  barcodeSupported: boolean;
  cameraApiSupported: boolean;
  speechSupported: boolean;
  activeModel: string;
  // Memoria
  memoryNotes: GiaMemoryNote[];
  onAddMemoryNote: (title: string, content: string, pinned: boolean) => void;
  onTogglePinMemory: (id: string) => void;
  onDeleteMemoryNote: (id: string) => void;
  onClearMemoryNotes: () => void;
  onReuseTextInChat: (text: string) => void;
  // soul.md
  soulMd: string;
  onSaveSoulMd: (next: string) => void;
  // Historial
  history: MuseHistoryItem[];
  onLoadHistoryItem: (item: MuseHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
}

export const GiaSecondaryPanelView: React.FC<SecondaryPanelProps> = ({
  activePanel,
  onClose,
  onSwitchTab,
  onSelectEyeMode,
  onSelectTool,
  soulEnabled,
  onToggleSoulEnabled,
  memoryContextEnabled,
  onToggleMemoryContextEnabled,
  barcodeSupported,
  cameraApiSupported,
  speechSupported,
  activeModel,
  memoryNotes,
  onAddMemoryNote,
  onTogglePinMemory,
  onDeleteMemoryNote,
  onClearMemoryNotes,
  onReuseTextInChat,
  soulMd,
  onSaveSoulMd,
  history,
  onLoadHistoryItem,
  onDeleteHistoryItem,
  onClearHistory,
}) => {
  const [memTitle, setMemTitle] = useState('');
  const [memContent, setMemContent] = useState('');
  const [soulDraft, setSoulDraft] = useState(soulMd);
  const [soulSavedToast, setSoulSavedToast] = useState(false);

  if (activePanel === 'none') return null;

  return (
    <div className="rounded-2xl border border-amber-500/35 bg-[#0c0905]/95 backdrop-blur-xl p-4 sm:p-5 shadow-[0_12px_36px_rgba(0,0,0,0.85)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
        <div className="flex items-center gap-2">
          {activePanel === 'acciones' && <Zap className="w-4 h-4 text-amber-400" />}
          {activePanel === 'inteligencia' && <Sparkles className="w-4 h-4 text-amber-400" />}
          {activePanel === 'memoria' && <Layers className="w-4 h-4 text-amber-400" />}
          {activePanel === 'soul' && <FileText className="w-4 h-4 text-amber-400" />}
          {activePanel === 'historial' && <History className="w-4 h-4 text-amber-400" />}
          <h2 className="text-sm font-bold text-amber-100">
            {activePanel === 'acciones' && 'Acciones rápidas de Solaris GAMETA Core'}
            {activePanel === 'inteligencia' && 'Inteligencia y capacidades reales del núcleo'}
            {activePanel === 'memoria' && `Memoria local persistente (${memoryNotes.length})`}
            {activePanel === 'soul' && 'Editor local de soul.md (Identidad e instrucciones)'}
            {activePanel === 'historial' && `Historial local de análisis (${history.length})`}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 rounded-full bg-[#161109] hover:bg-amber-500/15 border border-amber-500/30 text-xs font-medium text-amber-200 cursor-pointer transition-colors"
        >
          Cerrar panel
        </button>
      </div>

      {/* ACCIONES */}
      {activePanel === 'acciones' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {[
            {
              label: 'Chat conversacional GIA',
              desc: 'Consulta directa en español con historial multi-turno',
              icon: <MessageSquare className="w-4 h-4 text-amber-400" />,
              onClick: () => {
                onSwitchTab('chat');
                onClose();
              },
            },
            {
              label: 'Escaneo visual (Ojo)',
              desc: 'Analiza imágenes o captura con cámara bajo permiso',
              icon: <Scan className="w-4 h-4 text-orange-400" />,
              onClick: () => {
                onSelectEyeMode('scan');
                onSwitchTab('ojo');
                onClose();
              },
            },
            {
              label: 'Extraer Texto / OCR',
              desc: 'Lectura fiel de texto visible en fotos o PDFs',
              icon: <FileText className="w-4 h-4 text-amber-300" />,
              onClick: () => {
                onSelectEyeMode('ocr');
                onSwitchTab('ojo');
                onClose();
              },
            },
            {
              label: 'Leer QR / Códigos',
              desc: 'Detección local con BarcodeDetector + análisis GIA',
              icon: <Eye className="w-4 h-4 text-orange-300" />,
              onClick: () => {
                onSelectEyeMode('codes');
                onSwitchTab('ojo');
                onClose();
              },
            },
            {
              label: 'Generar HTML / JSON / SVG',
              desc: 'Abre el panel Laptop con todas las herramientas',
              icon: <Laptop className="w-4 h-4 text-amber-400" />,
              onClick: () => {
                onSelectTool('html');
                onSwitchTab('laptop');
                onClose();
              },
            },
            {
              label: 'Preparar borrador interno',
              desc: 'Organiza y exporta sin publicar automáticamente',
              icon: <Share2 className="w-4 h-4 text-orange-400" />,
              onClick: () => {
                onSwitchTab('publicar');
                onClose();
              },
            },
          ].map((act) => (
            <button
              key={act.label}
              type="button"
              onClick={act.onClick}
              className="p-3.5 rounded-xl bg-[#141009] hover:bg-[#1c160c] border border-amber-500/20 hover:border-amber-400/55 text-left transition-all cursor-pointer space-y-1"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-amber-100">
                {act.icon}
                <span>{act.label}</span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">{act.desc}</p>
            </button>
          ))}
        </div>
      )}

      {/* INTELIGENCIA */}
      {activePanel === 'inteligencia' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#141009] border border-amber-500/20 space-y-3">
            <div className="font-bold text-amber-200">Configuración activa del servidor</div>
            <div className="space-y-1.5 text-neutral-300 font-mono text-[12px]">
              <div className="flex justify-between gap-2">
                <span className="text-neutral-400">Endpoint:</span>
                <span className="text-amber-300">/api/gia/muse-analyze</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-neutral-400">Modelo:</span>
                <span className="text-amber-300">{activeModel || 'gemini-3.5-flash-lite'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-neutral-400">Tiempo límite:</span>
                <span className="text-neutral-200">25 s servidor / 30 s cliente</span>
              </div>
            </div>

            <div className="pt-2 border-t border-amber-500/15 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-neutral-200">Aplicar instrucciones de soul.md</span>
                <input
                  type="checkbox"
                  checked={soulEnabled}
                  onChange={(e) => onToggleSoulEnabled(e.target.checked)}
                  className="accent-amber-500 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-neutral-200">Incluir notas fijadas de Memoria</span>
                <input
                  type="checkbox"
                  checked={memoryContextEnabled}
                  onChange={(e) => onToggleMemoryContextEnabled(e.target.checked)}
                  className="accent-amber-500 w-4 h-4"
                />
              </label>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#141009] border border-amber-500/20 space-y-2.5">
            <div className="font-bold text-amber-200">Capacidades reales del navegador</div>
            <div className="space-y-2 text-neutral-300">
              <div className="flex items-center justify-between gap-2">
                <span>Cámara web (bajo permiso explícito)</span>
                <span className={cameraApiSupported ? 'text-amber-300 font-semibold' : 'text-neutral-500'}>
                  {cameraApiSupported ? 'Compatible' : 'No compatible'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Dictado por voz (SpeechRecognition)</span>
                <span className={speechSupported ? 'text-amber-300 font-semibold' : 'text-neutral-400'}>
                  {speechSupported ? 'Nativo disponible' : 'Usa grabación de audio'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Lector local BarcodeDetector (QR/Barras)</span>
                <span className={barcodeSupported ? 'text-amber-300 font-semibold' : 'text-neutral-400'}>
                  {barcodeSupported ? 'Disponible' : 'Respaldo por visión IA'}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed pt-1 border-t border-amber-500/15">
              Todas las respuestas provienen del servidor sin datos simulados. Cámara y micrófono permanecen apagados hasta que pulses su botón.
            </p>
          </div>
        </div>
      )}

      {/* MEMORIA */}
      {activePanel === 'memoria' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#141009] border border-amber-500/20 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={memTitle}
                onChange={(e) => setMemTitle(e.target.value)}
                placeholder="Título breve (ej. Preferencia, Proyecto...)"
                className="px-3 py-2 rounded-xl bg-[#090704] border border-amber-500/25 focus:border-amber-400 focus:outline-none text-xs text-white placeholder:text-neutral-500"
              />
              <input
                type="text"
                value={memContent}
                onChange={(e) => setMemContent(e.target.value)}
                placeholder="Dato real que deseas recordar localmente..."
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#090704] border border-amber-500/25 focus:border-amber-400 focus:outline-none text-xs text-white placeholder:text-neutral-500"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-neutral-400">
                Las notas fijadas con pin se envían como contexto a GIA cuando está activo en Inteligencia.
              </span>
              <div className="flex items-center gap-2">
                {memoryNotes.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearMemoryNotes}
                    className="px-3 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs text-neutral-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Limpiar todo</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={!memContent.trim()}
                  onClick={() => {
                    onAddMemoryNote(memTitle.trim() || 'Nota de memoria', memContent.trim(), true);
                    setMemTitle('');
                    setMemContent('');
                  }}
                  className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 disabled:opacity-40 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Guardar memoria</span>
                </button>
              </div>
            </div>
          </div>

          {memoryNotes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-amber-500/25 bg-[#090704] p-6 text-center text-xs text-neutral-400">
              Tu Memoria local está vacía. Guarda aquí instrucciones o datos clave para reutilizarlos en tus consultas con GIA.
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {memoryNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-3 rounded-xl bg-[#141009] border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                      <span>{note.title}</span>
                      <span className="text-[11px] font-normal text-neutral-400">
                        · {note.pinned ? 'Fijada en contexto' : 'Solo archivo'}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-200 break-words">{note.content}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePinMemory(note.id)}
                      className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium border flex items-center gap-1 cursor-pointer ${
                        note.pinned
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-neutral-900 border-neutral-700 text-neutral-300'
                      }`}
                      title={note.pinned ? 'Quitar del contexto IA' : 'Fijar en contexto IA'}
                    >
                      {note.pinned ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
                      <span>{note.pinned ? 'Desfijar' : 'Fijar'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onReuseTextInChat(note.content);
                        onClose();
                      }}
                      className="px-2.5 py-1.5 rounded-full bg-neutral-900 hover:bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-200 cursor-pointer"
                    >
                      Usar en Chat
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteMemoryNote(note.id)}
                      aria-label="Eliminar memoria"
                      className="p-1.5 rounded-full bg-neutral-900 hover:bg-rose-950 text-neutral-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SOUL.MD */}
      {activePanel === 'soul' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-neutral-300">
              {soulEnabled
                ? 'Estado real: las instrucciones de soul.md se envían activamente al servidor en cada consulta de GIA.'
                : 'Estado real: guardado localmente, actualmente desactivado en las consultas.'}
            </span>
            <label className="inline-flex items-center gap-2 text-amber-200 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={soulEnabled}
                onChange={(e) => onToggleSoulEnabled(e.target.checked)}
                className="accent-amber-500 w-4 h-4"
              />
              <span>Aplicar a consultas</span>
            </label>
          </div>

          <textarea
            rows={8}
            value={soulDraft}
            onChange={(e) => setSoulDraft(e.target.value)}
            className="w-full rounded-xl bg-[#090704] border border-amber-500/30 focus:border-amber-400 focus:outline-none p-3.5 font-mono text-xs text-amber-100 leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSoulDraft(DEFAULT_SOUL_MD);
                  onSaveSoulMd(DEFAULT_SOUL_MD);
                  setSoulSavedToast(true);
                  window.setTimeout(() => setSoulSavedToast(false), 1800);
                }}
                className="px-3.5 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs text-neutral-200 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer base</span>
              </button>

              <button
                type="button"
                onClick={() => triggerTextDownload('soul.md', soulDraft, 'text/markdown')}
                className="px-3.5 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-amber-500/30 text-xs text-amber-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar soul.md</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onSaveSoulMd(soulDraft);
                setSoulSavedToast(true);
                window.setTimeout(() => setSoulSavedToast(false), 1800);
              }}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {soulSavedToast ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{soulSavedToast ? 'soul.md guardado' : 'Guardar soul.md'}</span>
            </button>
          </div>
        </div>
      )}

      {/* HISTORIAL */}
      {activePanel === 'historial' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-400">
              Análisis y generaciones guardadas en este navegador.
            </span>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="px-3 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs text-neutral-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar historial</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="rounded-xl border border-dashed border-amber-500/25 bg-[#090704] p-6 text-center text-xs text-neutral-400">
              El historial está vacío. Cada análisis o resultado real que ejecutes aparecerá aquí.
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#141009] border border-amber-500/20 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onLoadHistoryItem(item);
                      onClose();
                    }}
                    className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer group"
                  >
                    {item.previewThumb && (
                      <img
                        src={item.previewThumb}
                        alt={item.fileName || 'Miniatura'}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover border border-amber-500/30 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-100 group-hover:text-amber-300 truncate">
                        {item.fileName || item.prompt || 'Análisis GIA'}
                      </div>
                      <div className="text-[11px] text-neutral-400 truncate">
                        {item.fileType || item.mode} ·{' '}
                        {new Date(item.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteHistoryItem(item.id)}
                    aria-label="Eliminar entrada"
                    className="p-1.5 rounded-full bg-neutral-900 hover:bg-rose-950 text-neutral-400 hover:text-rose-300 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface LaptopToolsProps {
  activeTool: GiaToolId;
  onSelectTool: (tool: GiaToolId) => void;
  soulMd: string;
  soulEnabled: boolean;
  memoryContext: string;
  onSaveArtifact: (artifact: GiaArtifactItem) => void;
  onRecordHistory: (item: MuseHistoryItem) => void;
  // Camera integration props for the camera-describe tool
  cameraActive: boolean;
  cameraPreviewUrl: string;
  cameraPreviewName: string;
  onActivateCameraFromTool: () => void;
  onCaptureAndDescribeCamera: () => Promise<string | null>;
}

const TOOL_TABS: Array<{ id: GiaToolId; label: string; icon: React.ReactNode }> = [
  { id: 'html', label: 'HTML', icon: <FileCode2 className="w-3.5 h-3.5" /> },
  { id: 'json', label: 'JSON', icon: <Braces className="w-3.5 h-3.5" /> },
  { id: 'svg-sticker', label: 'Sticker SVG', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'script', label: 'Script', icon: <Terminal className="w-3.5 h-3.5" /> },
  { id: 'camera-describe', label: 'Describir cámara', icon: <Camera className="w-3.5 h-3.5" /> },
];

export const GiaLaptopToolsPanel: React.FC<LaptopToolsProps> = ({
  activeTool,
  onSelectTool,
  soulMd,
  soulEnabled,
  memoryContext,
  onSaveArtifact,
  onRecordHistory,
  cameraActive,
  cameraPreviewUrl,
  cameraPreviewName,
  onActivateCameraFromTool,
  onCaptureAndDescribeCamera,
}) => {
  const [toolPrompt, setToolPrompt] = useState('');
  const [toolSourceInput, setToolSourceInput] = useState('');
  const [scriptLang, setScriptLang] = useState<'TypeScript' | 'JavaScript' | 'Python' | 'Bash'>(
    'TypeScript'
  );
  const [toolOutput, setToolOutput] = useState('');
  const [toolError, setToolError] = useState<string | null>(null);
  const [toolLoading, setToolLoading] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [showSafeHtmlPreview, setShowSafeHtmlPreview] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const sanitizedSvg = useMemo(
    () => (activeTool === 'svg-sticker' && toolOutput ? sanitizeSvgMarkup(toolOutput) : ''),
    [activeTool, toolOutput]
  );

  const extractedCode = useMemo(
    () => (toolOutput ? extractPrimaryCodeBlock(toolOutput) : ''),
    [toolOutput]
  );

  const handleRunTool = async () => {
    setToolError(null);

    if (activeTool === 'camera-describe') {
      if (cameraActive) {
        setToolLoading(true);
        try {
          const text = await onCaptureAndDescribeCamera();
          if (text) setToolOutput(text);
        } finally {
          setToolLoading(false);
        }
        return;
      }
      if (!cameraPreviewUrl) {
        setToolError(
          'Activa la cámara o sube primero una imagen en la pestaña Ojo para que GIA la describa.'
        );
        return;
      }
    } else if (!toolPrompt.trim() && !toolSourceInput.trim()) {
      setToolError('Escribe una instrucción o pega contenido en el área de entrada.');
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);
    setToolLoading(true);

    try {
      const composedPrompt =
        activeTool === 'script'
          ? `Lenguaje objetivo: ${scriptLang}. ${toolPrompt.trim() || 'Mejora o revisa este script.'}`
          : toolPrompt.trim();

      const res = await fetch('/api/gia/muse-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: composedPrompt,
          mode: activeTool === 'camera-describe' ? 'scan' : 'code',
          toolMode: activeTool,
          soulMd: soulEnabled ? soulMd : undefined,
          memoryContext: memoryContext || undefined,
          textContent: toolSourceInput.trim() || undefined,
          fileDataUrl: activeTool === 'camera-describe' ? cameraPreviewUrl : undefined,
          fileName: activeTool === 'camera-describe' ? cameraPreviewName : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToolError(data?.error || `Error del servidor (${res.status}) al ejecutar herramienta.`);
        return;
      }

      const rawResult = String(data?.analysis || '').trim();
      if (!rawResult) {
        setToolError('La IA no devolvió resultado para esta herramienta.');
        return;
      }

      setToolOutput(rawResult);

      onRecordHistory({
        id: `gia-tool-${Date.now()}`,
        mode: activeTool,
        prompt: composedPrompt || 'Herramienta Solaris',
        fileType: `Herramienta ${activeTool}`,
        detectedCodes: [],
        analysis: rawResult,
        model: String(data?.model || 'gemini-3.5-flash-lite'),
        createdAt: String(data?.timestamp || new Date().toISOString()),
      });
    } catch (err: any) {
      setToolError(
        err?.name === 'AbortError'
          ? 'La herramienta superó el límite de 30 s sin respuesta.'
          : 'No se pudo conectar con el servidor de GIA.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setToolLoading(false);
    }
  };

  const handleValidateLocalJson = () => {
    setToolError(null);
    const candidate = toolSourceInput.trim() || extractedCode;
    if (!candidate) {
      setToolError('Pega o genera JSON primero para validarlo.');
      return;
    }
    try {
      const parsed = JSON.parse(candidate);
      const formatted = JSON.stringify(parsed, null, 2);
      setToolOutput(formatted);
    } catch (err: any) {
      setToolError(`JSON inválido: ${err?.message || 'error de sintaxis'}`);
    }
  };

  const fileExtension =
    activeTool === 'html'
      ? 'html'
      : activeTool === 'json'
        ? 'json'
        : activeTool === 'svg-sticker'
          ? 'svg'
          : activeTool === 'script'
            ? scriptLang === 'Python'
              ? 'py'
              : scriptLang === 'Bash'
                ? 'sh'
                : scriptLang === 'JavaScript'
                  ? 'js'
                  : 'ts'
            : 'txt';

  const mimeType =
    activeTool === 'html'
      ? 'text/html'
      : activeTool === 'json'
        ? 'application/json'
        : activeTool === 'svg-sticker'
          ? 'image/svg+xml'
          : 'text/plain';

  const deliverableText =
    activeTool === 'svg-sticker' && sanitizedSvg
      ? sanitizedSvg
      : activeTool === 'camera-describe'
        ? toolOutput
        : extractedCode || toolOutput;

  return (
    <div className="space-y-4">
      {/* Tool Selector Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {TOOL_TABS.map((t) => {
          const active = activeTool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                onSelectTool(t.id);
                setToolError(null);
                setShowSafeHtmlPreview(false);
              }}
              className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all border ${
                active
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold border-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                  : 'bg-[#141009] text-neutral-300 border-amber-500/25 hover:border-amber-400/55 hover:text-amber-100'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Workstation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Input Controls */}
        <div className="lg:col-span-6 rounded-2xl border border-amber-500/30 bg-[#0c0905]/95 p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-amber-100 flex items-center gap-2">
              <Laptop className="w-4 h-4 text-amber-400" />
              <span>
                {activeTool === 'html' && 'Generar / Editar HTML'}
                {activeTool === 'json' && 'Generar / Validar JSON'}
                {activeTool === 'svg-sticker' && 'Creador de Sticker SVG'}
                {activeTool === 'script' && 'Generador / Editor de Script'}
                {activeTool === 'camera-describe' && 'Describir imagen de cámara'}
              </span>
            </h3>
            {activeTool === 'script' && (
              <select
                value={scriptLang}
                onChange={(e) => setScriptLang(e.target.value as any)}
                className="px-2.5 py-1 rounded-lg bg-[#141009] border border-amber-500/30 text-xs text-amber-200 focus:outline-none"
              >
                <option value="TypeScript">TypeScript</option>
                <option value="JavaScript">JavaScript</option>
                <option value="Python">Python</option>
                <option value="Bash">Bash</option>
              </select>
            )}
          </div>

          {activeTool === 'camera-describe' ? (
            <div className="space-y-3">
              <p className="text-xs text-neutral-300 leading-relaxed">
                Captura una foto con tu cámara (bajo permiso explícito) o usa la última imagen cargada en «Ojo» para obtener una descripción real de Solaris GAMETA Core.
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onActivateCameraFromTool}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-[#141009] hover:bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{cameraActive ? 'Cámara activa en Ojo' : 'Activar cámara en Ojo'}</span>
                </button>
              </div>

              {cameraPreviewUrl && cameraPreviewUrl.startsWith('data:image/') && (
                <div className="rounded-xl overflow-hidden border border-amber-500/30 bg-black p-2 flex items-center gap-3">
                  <img
                    src={cameraPreviewUrl}
                    alt={cameraPreviewName || 'Vista previa'}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 text-xs">
                    <div className="font-semibold text-amber-100 truncate">
                      {cameraPreviewName || 'Imagen lista'}
                    </div>
                    <div className="text-neutral-400">Lista para describir con GIA</div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-neutral-300">
                {activeTool === 'svg-sticker'
                  ? 'Describe el sticker vectorial (forma, emblema, colores)'
                  : 'Instrucción para GIA'}
              </label>
              <textarea
                rows={3}
                value={toolPrompt}
                onChange={(e) => setToolPrompt(e.target.value)}
                placeholder={
                  activeTool === 'html'
                    ? 'Ej: Tarjeta oscura elegante para mostrar un perfil con botón de contacto...'
                    : activeTool === 'json'
                      ? 'Ej: Estructura JSON para catálogo de 3 productos con precio y stock...'
                      : activeTool === 'svg-sticker'
                        ? 'Ej: Insignia hexagonal negra y dorado neón con icono de rayo solar...'
                        : 'Ej: Función en TypeScript para normalizar teléfonos de 10 dígitos...'
                }
                className="w-full rounded-xl bg-[#090704] border border-amber-500/25 focus:border-amber-400 focus:outline-none p-3 text-xs text-white placeholder:text-neutral-500"
              />
            </div>
          )}

          {activeTool !== 'camera-describe' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-neutral-300">
                Código o contenido base opcional (para editar, corregir o validar)
              </label>
              <textarea
                rows={5}
                value={toolSourceInput}
                onChange={(e) => setToolSourceInput(e.target.value)}
                placeholder="Pega aquí tu HTML, JSON, SVG o script existente..."
                className="w-full rounded-xl bg-[#090704] border border-amber-500/25 focus:border-amber-400 focus:outline-none p-3 font-mono text-xs text-amber-100 placeholder:text-neutral-500"
              />
            </div>
          )}

          {activeTool === 'script' && (
            <div className="rounded-xl border border-amber-500/25 bg-[#141009] px-3 py-2 text-[11px] text-amber-200/90 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Modo seguro: los scripts generados solo se muestran para revisar, copiar o descargar; nunca se ejecutan automáticamente.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2">
            {activeTool === 'json' && (
              <button
                type="button"
                onClick={handleValidateLocalJson}
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#141009] hover:bg-amber-500/15 border border-amber-500/35 text-xs font-semibold text-amber-200 cursor-pointer"
              >
                Validar y formatear local
              </button>
            )}

            <button
              type="button"
              disabled={toolLoading}
              onClick={() => void handleRunTool()}
              className="min-h-[42px] px-5 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 disabled:opacity-50 text-black font-bold text-xs flex items-center gap-2 cursor-pointer shadow-[0_0_18px_rgba(245,158,11,0.3)]"
            >
              {toolLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              <span>
                {toolLoading
                  ? 'Procesando...'
                  : activeTool === 'camera-describe' && cameraActive
                    ? 'Capturar y describir'
                    : 'Ejecutar herramienta'}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Tool Result & Safe Actions */}
        <div className="lg:col-span-6 rounded-2xl border border-amber-500/30 bg-[#0c0905]/95 p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-amber-100 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-orange-400" />
              <span>Resultado generado</span>
            </h3>

            {deliverableText && (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeTool === 'html' && (
                  <button
                    type="button"
                    onClick={() => setShowSafeHtmlPreview((p) => !p)}
                    className="px-3 py-1.5 rounded-full bg-[#141009] hover:bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-200 cursor-pointer"
                  >
                    {showSafeHtmlPreview ? 'Ver código' : 'Vista previa estática'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(deliverableText);
                    setCopiedOutput(true);
                    window.setTimeout(() => setCopiedOutput(false), 1600);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#141009] hover:bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-200 flex items-center gap-1 cursor-pointer"
                >
                  {copiedOutput ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedOutput ? 'Copiado' : 'Copiar'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    triggerTextDownload(
                      `gia-solaris-${activeTool}-${Date.now()}.${fileExtension}`,
                      deliverableText,
                      mimeType
                    )
                  }
                  className="px-3 py-1.5 rounded-full bg-[#141009] hover:bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-200 flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.{fileExtension}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSaveArtifact({
                      id: `art-${Date.now()}`,
                      toolId: activeTool,
                      title:
                        toolPrompt.trim().slice(0, 60) ||
                        `Archivo ${activeTool.toUpperCase()}`,
                      content: deliverableText,
                      mimeType,
                      fileExtension,
                      createdAt: new Date().toISOString(),
                    });
                    setSavedNotice(true);
                    window.setTimeout(() => setSavedNotice(false), 1800);
                  }}
                  className="px-3 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-[11px] text-amber-100 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>{savedNotice ? 'Guardado' : 'A Carpeta'}</span>
                </button>
              </div>
            )}
          </div>

          {toolError && (
            <div className="rounded-xl border border-rose-500/45 bg-rose-950/35 p-3 text-xs text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
              <span>{toolError}</span>
            </div>
          )}

          {toolLoading && (
            <div className="rounded-xl border border-amber-500/25 bg-[#090704] p-6 text-center space-y-2">
              <RefreshCw className="w-5 h-5 text-amber-400 animate-spin mx-auto" />
              <p className="text-xs text-neutral-300">Procesando en Solaris GAMETA Core...</p>
            </div>
          )}

          {!toolLoading && !toolOutput && !toolError && (
            <div className="rounded-xl border border-dashed border-amber-500/25 bg-[#090704] p-8 text-center text-xs text-neutral-400">
              El resultado real generado por la herramienta aparecerá aquí listo para copiar, descargar o guardar en Carpeta.
            </div>
          )}

          {!toolLoading && toolOutput && (
            <div className="space-y-3">
              {activeTool === 'svg-sticker' && sanitizedSvg && (
                <div className="rounded-xl border border-amber-500/30 bg-[#070604] p-4 flex flex-col items-center gap-2">
                  <img
                    src={`data:image/svg+xml;utf8,${encodeURIComponent(sanitizedSvg)}`}
                    alt="Sticker SVG generado"
                    className="w-40 h-40 object-contain"
                  />
                  <span className="text-[11px] text-amber-300">Vista previa SVG segura</span>
                </div>
              )}

              {activeTool === 'html' && showSafeHtmlPreview ? (
                <iframe
                  sandbox=""
                  title="Vista previa estática sin scripts"
                  srcDoc={deliverableText}
                  className="w-full h-72 rounded-xl border border-amber-500/30 bg-white"
                />
              ) : (
                <pre className="rounded-xl border border-amber-500/25 bg-[#090704] p-3.5 text-xs font-mono text-amber-100 whitespace-pre-wrap max-h-80 overflow-auto">
                  {deliverableText}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface CarpetaViewProps {
  artifacts: GiaArtifactItem[];
  history: MuseHistoryItem[];
  onDeleteArtifact: (id: string) => void;
  onClearArtifacts: () => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  onLoadHistoryItem: (item: MuseHistoryItem) => void;
  onPrepareInPublicar: (title: string, content: string) => void;
}

export const GiaCarpetaView: React.FC<CarpetaViewProps> = ({
  artifacts,
  history,
  onDeleteArtifact,
  onClearArtifacts,
  onDeleteHistoryItem,
  onClearHistory,
  onLoadHistoryItem,
  onPrepareInPublicar,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Generated Files / Artifacts */}
      <div className="lg:col-span-6 rounded-2xl border border-amber-500/30 bg-[#0c0905]/95 p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-amber-100 flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-amber-400" />
            <span>Archivos y entregas guardadas ({artifacts.length})</span>
          </h2>
          {artifacts.length > 0 && (
            <button
              type="button"
              onClick={onClearArtifacts}
              className="px-3 py-1 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] text-neutral-300 cursor-pointer"
            >
              Vaciar archivos
            </button>
          )}
        </div>

        {artifacts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-amber-500/25 bg-[#090704] p-7 text-center text-xs text-neutral-400">
            Guarda aquí tus HTML, JSON, stickers SVG o scripts desde la pestaña Laptop para reutilizarlos o descargarlos luego.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {artifacts.map((art) => (
              <div
                key={art.id}
                className="rounded-xl border border-amber-500/20 bg-[#141009] p-3 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-amber-100 truncate">{art.title}</div>
                    <div className="text-[11px] text-neutral-400">
                      .{art.fileExtension} ·{' '}
                      {new Date(art.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard?.writeText(art.content);
                        setCopiedId(art.id);
                        window.setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#090704] border border-amber-500/30 text-[11px] text-amber-200 cursor-pointer"
                    >
                      {copiedId === art.id ? 'Copiado' : 'Copiar'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerTextDownload(
                          `${art.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${art.fileExtension}`,
                          art.content,
                          art.mimeType
                        )
                      }
                      className="px-2.5 py-1 rounded-full bg-[#090704] border border-amber-500/30 text-[11px] text-amber-200 cursor-pointer"
                    >
                      Bajar
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrepareInPublicar(art.title, art.content)}
                      className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-[11px] text-amber-200 cursor-pointer"
                    >
                      A Publicar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteArtifact(art.id)}
                      aria-label="Eliminar archivo"
                      className="p-1.5 rounded-full text-neutral-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <pre className="rounded-lg bg-[#090704] border border-amber-500/15 p-2.5 text-[11px] font-mono text-neutral-200 max-h-24 overflow-auto whitespace-pre-wrap">
                  {art.content.slice(0, 420)}
                  {art.content.length > 420 ? '\n…' : ''}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analysis History Folder */}
      <div className="lg:col-span-6 rounded-2xl border border-amber-500/30 bg-[#0c0905]/95 p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-amber-100 flex items-center gap-2">
            <Archive className="w-4 h-4 text-orange-400" />
            <span>Resultados e historial local ({history.length})</span>
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="px-3 py-1 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] text-neutral-300 cursor-pointer"
            >
              Limpiar todo
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl border border-dashed border-amber-500/25 bg-[#090704] p-7 text-center text-xs text-neutral-400">
            Tu Carpeta de resultados está vacía. Cada escaneo, OCR o análisis aparecerá aquí.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {history.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-amber-500/20 bg-[#141009] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.previewThumb ? (
                      <img
                        src={item.previewThumb}
                        alt={item.fileName || 'Miniatura'}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover border border-amber-500/30 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-[#090704] border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-100 truncate">
                        {item.fileName || item.prompt || 'Análisis GIA'}
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        {item.fileType || item.mode} ·{' '}
                        {new Date(item.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadHistoryItem(item)}
                      className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-[11px] text-amber-200 cursor-pointer"
                    >
                      Abrir
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onPrepareInPublicar(
                          item.fileName || item.prompt || 'Resultado GIA',
                          item.analysis
                        )
                      }
                      className="px-2.5 py-1 rounded-full bg-[#090704] border border-amber-500/30 text-[11px] text-amber-200 cursor-pointer"
                    >
                      Preparar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHistoryItem(item.id)}
                      aria-label="Eliminar"
                      className="p-1.5 rounded-full text-neutral-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-neutral-300 line-clamp-2">{item.analysis}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface PublicarPrepProps {
  initialTitle: string;
  initialContent: string;
  artifacts: GiaArtifactItem[];
  history: MuseHistoryItem[];
}

export const GiaPublicarPrepView: React.FC<PublicarPrepProps> = ({
  initialTitle,
  initialContent,
  artifacts,
  history,
}) => {
  const [title, setTitle] = useState(initialTitle || '');
  const [category, setCategory] = useState('Entrega técnica GIA');
  const [body, setBody] = useState(initialContent || '');
  const [copiedBundle, setCopiedBundle] = useState(false);

  React.useEffect(() => {
    if (initialTitle) setTitle(initialTitle);
    if (initialContent) setBody(initialContent);
  }, [initialTitle, initialContent]);

  const markdownPackage = `# ${title.trim() || 'Borrador Solaris GAMETA Core'}\n\n- Categoría interna: ${category}\n- Generado en: Wesxapp · GIA Scaner Muse AI\n\n---\n\n${body.trim() || 'Sin contenido redactado aún.'}\n`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 rounded-2xl border border-amber-500/30 bg-[#0c0905]/95 p-5 space-y-4">
        <div className="rounded-xl border border-amber-500/35 bg-[#141009] px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Vista de preparación interna únicamente: este panel organiza y exporta borradores locales. No publica en internet ni envía datos automáticamente fuera de este dispositivo.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs">
            <span className="text-neutral-300 font-medium">Título del paquete</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Análisis visual o componente Solaris"
              className="w-full px-3 py-2 rounded-xl bg-[#090704] border border-amber-500/25 focus:border-amber-400 focus:outline-none text-white"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-neutral-300 font-medium">Etiqueta interna</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#090704] border border-amber-500/25 focus:border-amber-400 focus:outline-none text-amber-100"
            >
              <option value="Entrega técnica GIA">Entrega técnica GIA</option>
              <option value="Reporte visual / OCR">Reporte visual / OCR</option>
              <option value="Recurso HTML / JSON / SVG">Recurso HTML / JSON / SVG</option>
            </select>
          </label>
        </div>

        {(artifacts.length > 0 || history.length > 0) && (
          <div className="space-y-1.5">
            <div className="text-xs text-neutral-400">Cargar contenido rápido desde Carpeta:</div>
            <div className="flex flex-wrap gap-1.5">
              {artifacts.slice(0, 3).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    setTitle(a.title);
                    setBody(a.content);
                  }}
                  className="px-3 py-1 rounded-full bg-[#141009] hover:bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-200 cursor-pointer"
                >
                  {a.title.slice(0, 26)}
                </button>
              ))}
              {history.slice(0, 3).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setTitle(h.fileName || h.prompt || 'Resultado GIA');
                    setBody(h.analysis);
                  }}
                  className="px-3 py-1 rounded-full bg-[#141009] hover:bg-amber-500/15 border border-amber-500/30 text-[11px] text-neutral-200 cursor-pointer"
                >
                  {(h.fileName || h.prompt || 'Análisis').slice(0, 26)}
                </button>
              ))}
            </div>
          </div>
        )}

        <label className="block space-y-1 text-xs">
          <span className="text-neutral-300 font-medium">Contenido del borrador</span>
          <textarea
            rows={7}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Redacta aquí o carga un resultado de GIA..."
            className="w-full p-3 rounded-xl bg-[#090704] border border-amber-500/25 focus:border-amber-400 focus:outline-none text-xs text-neutral-100 font-mono"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard?.writeText(markdownPackage);
              setCopiedBundle(true);
              window.setTimeout(() => setCopiedBundle(false), 1800);
            }}
            className="min-h-[40px] px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            {copiedBundle ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedBundle ? 'Borrador copiado' : 'Copiar borrador'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              triggerTextDownload(
                `borrador-solaris-${Date.now()}.md`,
                markdownPackage,
                'text/markdown'
              )
            }
            className="min-h-[40px] px-4 py-2 rounded-full bg-[#141009] hover:bg-amber-500/15 border border-amber-500/35 text-xs font-semibold text-amber-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Exportar .md local</span>
          </button>
        </div>
      </div>

      {/* Internal Preview Card */}
      <div className="lg:col-span-5 rounded-2xl border border-amber-500/30 bg-[#0c0905]/95 p-5 space-y-3">
        <div className="flex items-center justify-between text-xs text-amber-300 font-semibold">
          <span>Vista previa interna</span>
          <span>Sin envío externo</span>
        </div>
        <div className="rounded-xl border border-amber-500/25 bg-[#120e07] p-4 space-y-2.5">
          <div className="text-[11px] text-orange-300 font-mono">{category}</div>
          <h3 className="text-base font-bold text-white">
            {title.trim() || 'Sin título definido'}
          </h3>
          <pre className="text-xs text-neutral-300 whitespace-pre-wrap font-sans leading-relaxed max-h-72 overflow-y-auto">
            {body.trim() || 'Completa el borrador a la izquierda para previsualizar cómo quedará tu ficha interna.'}
          </pre>
        </div>
      </div>
    </div>
  );
};
