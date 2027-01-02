import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkPlus,
  Camera,
  CameraOff,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileText,
  FolderOpen,
  History,
  Image as ImageIcon,
  Laptop,
  Layers,
  MessageSquare,
  Mic,
  MicOff,
  QrCode,
  RefreshCw,
  Scan,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import {
  ARTIFACTS_STORAGE_KEY,
  CHAT_STORAGE_KEY,
  EyeAnalysisMode,
  GiaArtifactItem,
  GiaChatMessage,
  GiaMemoryNote,
  GiaToolId,
  HISTORY_STORAGE_KEY,
  MEMORY_STORAGE_KEY,
  MuseHistoryItem,
  PrimaryGiaTab,
  SOUL_ENABLED_KEY,
  SecondaryGiaPanel,
  formatBytes,
  loadJsonStorage,
  loadSoulMd,
  saveArtifacts,
  saveChatMessages,
  saveHistory,
  saveMemoryNotes,
  saveSoulMd,
  triggerTextDownload,
} from './giaTypes';
import {
  GiaCarpetaView,
  GiaLaptopToolsPanel,
  GiaPublicarPrepView,
  GiaSecondaryPanelView,
} from './GiaToolsWorkspace';
import { GametaUnifiedSearch } from './GametaUnifiedSearch';

export type { DetectedCodeItem, MuseHistoryItem } from './giaTypes';

interface ScanerMuseAiViewProps {
  onBack?: () => void;
  userLabel?: string;
  onOpenWexContact?: (contactId: string) => void;
  onOpenLDtelChannel?: (channelId?: string, query?: string) => void;
}

const PRIMARY_TABS: Array<{ id: PrimaryGiaTab; label: string; icon: React.ReactNode }> = [
  { id: 'chat', label: 'Chat', icon: <MessageSquare className="w-4 h-4" /> },
  { id: 'ojo', label: 'Ojo', icon: <Eye className="w-4 h-4" /> },
  { id: 'carpeta', label: 'Carpeta', icon: <FolderOpen className="w-4 h-4" /> },
  { id: 'publicar', label: 'Publicar', icon: <Share2 className="w-4 h-4" /> },
  { id: 'laptop', label: 'Laptop', icon: <Laptop className="w-4 h-4" /> },
];

const SECONDARY_SECTIONS: Array<{
  id: Exclude<SecondaryGiaPanel, 'none'>;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'acciones', label: 'Acciones', icon: <Zap className="w-3.5 h-3.5" /> },
  { id: 'inteligencia', label: 'Inteligencia', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'memoria', label: 'Memoria', icon: <Layers className="w-3.5 h-3.5" /> },
  { id: 'soul', label: 'soul.md', icon: <FileText className="w-3.5 h-3.5" /> },
  { id: 'historial', label: 'Historial', icon: <History className="w-3.5 h-3.5" /> },
];

const EYE_MODE_OPTIONS: Array<{ id: EyeAnalysisMode; label: string; icon: React.ReactNode }> = [
  { id: 'scan', label: 'Escaneo visual', icon: <Scan className="w-3.5 h-3.5" /> },
  { id: 'ocr', label: 'Texto / OCR', icon: <FileText className="w-3.5 h-3.5" /> },
  { id: 'code', label: 'Código', icon: <Code2 className="w-3.5 h-3.5" /> },
  { id: 'codes', label: 'QR / Códigos', icon: <QrCode className="w-3.5 h-3.5" /> },
  { id: 'document', label: 'Documento', icon: <Sparkles className="w-3.5 h-3.5" /> },
];

async function createCompactThumbnail(dataUrl: string): Promise<string | undefined> {
  if (!dataUrl.startsWith('data:image/')) return undefined;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = dataUrl;
  });
}

async function compressImageIfNeeded(dataUrl: string): Promise<string> {
  if (!dataUrl.startsWith('data:image/') || dataUrl.length <= 2_400_000) {
    return dataUrl;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

type BarcodeDetectorCtor = new (options?: { formats?: string[] }) => {
  detect: (
    source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageBitmap
  ) => Promise<Array<{ format?: string; rawValue?: string }>>;
};

export const ScanerMuseAiView: React.FC<ScanerMuseAiViewProps> = ({
  onBack,
  userLabel,
  onOpenWexContact,
  onOpenLDtelChannel,
}) => {
  // Navigation & Active Modes
  const [primaryTab, setPrimaryTab] = useState<PrimaryGiaTab>('chat');
  const [secondaryPanel, setSecondaryPanel] = useState<SecondaryGiaPanel>('none');
  const [eyeMode, setEyeMode] = useState<EyeAnalysisMode>('scan');
  const [activeTool, setActiveTool] = useState<GiaToolId>('html');

  // Interactive Chat State
  const [chatMessages, setChatMessages] = useState<GiaChatMessage[]>(() =>
    loadJsonStorage<GiaChatMessage[]>(CHAT_STORAGE_KEY, [])
  );
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  // soul.md & Memoria local & Carpeta artifacts
  const [soulMd, setSoulMd] = useState<string>(() => loadSoulMd());
  const [soulEnabled, setSoulEnabled] = useState<boolean>(() =>
    loadJsonStorage<boolean>(SOUL_ENABLED_KEY, true)
  );
  const [memoryContextEnabled, setMemoryContextEnabled] = useState<boolean>(true);
  const [memoryNotes, setMemoryNotes] = useState<GiaMemoryNote[]>(() =>
    loadJsonStorage<GiaMemoryNote[]>(MEMORY_STORAGE_KEY, [])
  );
  const [artifacts, setArtifacts] = useState<GiaArtifactItem[]>(() =>
    loadJsonStorage<GiaArtifactItem[]>(ARTIFACTS_STORAGE_KEY, [])
  );

  // Publicar Internal Draft Handoff
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');

  // Eye (Ojo) Input State
  const [prompt, setPrompt] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState<string>('');
  const [textContent, setTextContent] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileMeta, setFileMeta] = useState<string>('');

  // Camera state (NEVER auto-started; asks permission only when user clicks Activar cámara)
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  // Microphone state (NEVER auto-started; asks permission only when user clicks Dictar)
  const [micActive, setMicActive] = useState(false);
  const [micModeLabel, setMicModeLabel] = useState<string>('');
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [micTarget, setMicTarget] = useState<'chat' | 'ojo'>('ojo');
  const micStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Capabilities
  const barcodeDetectorSupported = useMemo(
    () => typeof window !== 'undefined' && 'BarcodeDetector' in window,
    []
  );
  const cameraApiSupported = useMemo(
    () => typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia),
    []
  );
  const speechSupported = useMemo(
    () =>
      typeof window !== 'undefined' &&
      Boolean(
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .SpeechRecognition ||
          (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
      ),
    []
  );

  const [detectedCodes, setDetectedCodes] = useState<Array<{ format: string; rawValue: string }>>([]);
  const [barcodeNotice, setBarcodeNotice] = useState<string | null>(null);

  // Analysis & results state (Ojo)
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [analysisModel, setAnalysisModel] = useState<string>('gemini-3.5-flash-lite');
  const [analysisTimestamp, setAnalysisTimestamp] = useState<string>('');
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);
  const [copiedCodeValue, setCopiedCodeValue] = useState<string | null>(null);

  // Real user history (empty by default)
  const [history, setHistory] = useState<MuseHistoryItem[]>(() =>
    loadJsonStorage<MuseHistoryItem[]>(HISTORY_STORAGE_KEY, [])
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeAnalysisAbortRef = useRef<AbortController | null>(null);
  const chatAbortRef = useRef<AbortController | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const analysisCancelledByUserRef = useRef(false);

  const activeMemoryContext = useMemo(() => {
    if (!memoryContextEnabled) return '';
    const pinned = memoryNotes.filter((n) => n.pinned);
    if (pinned.length === 0) return '';
    return pinned.map((n) => `- ${n.title}: ${n.content}`).join('\n');
  }, [memoryContextEnabled, memoryNotes]);

  const stopCamera = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop error
        }
      });
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const stopMicrophone = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore recognition stop error
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore recorder stop error
      }
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop error
        }
      });
      micStreamRef.current = null;
    }
    setMicActive(false);
    setMicModeLabel('');
  }, []);

  useEffect(() => {
    return () => {
      activeAnalysisAbortRef.current?.abort();
      chatAbortRef.current?.abort();
      stopCamera();
      stopMicrophone();
    };
  }, [stopCamera, stopMicrophone]);

  useEffect(() => {
    if (cameraActive && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
      videoRef.current.play().catch(() => {
        // Ignore video autoplay promise errors
      });
    }
  }, [cameraActive]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatSending]);

  const detectBarcodesFromSource = useCallback(
    async (
      source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
    ): Promise<Array<{ format: string; rawValue: string }>> => {
      if (!barcodeDetectorSupported) return [];
      try {
        const Detector = (window as unknown as { BarcodeDetector: BarcodeDetectorCtor })
          .BarcodeDetector;
        const detector = new Detector();
        const found = await detector.detect(source);
        const mapped = found
          .filter((item) => typeof item.rawValue === 'string' && item.rawValue.trim().length > 0)
          .map((item) => ({
            format: String(item.format || 'código'),
            rawValue: String(item.rawValue),
          }));
        setBarcodeNotice(
          mapped.length > 0
            ? `Detectados ${mapped.length} código(s) reales con BarcodeDetector.`
            : 'BarcodeDetector no encontró códigos QR ni de barras en esta imagen.'
        );
        return mapped;
      } catch {
        setBarcodeNotice('No se pudo ejecutar BarcodeDetector sobre esta fuente.');
        return [];
      }
    },
    [barcodeDetectorSupported]
  );

  const scanUploadedImageBarcodes = useCallback(
    async (dataUrl: string) => {
      if (!barcodeDetectorSupported || !dataUrl.startsWith('data:image/')) {
        setDetectedCodes([]);
        return;
      }
      const img = new Image();
      img.onload = async () => {
        const codes = await detectBarcodesFromSource(img);
        setDetectedCodes(codes);
      };
      img.src = dataUrl;
    },
    [barcodeDetectorSupported, detectBarcodesFromSource]
  );

  const handleActivateCamera = async (requestedFacing: 'environment' | 'user' = cameraFacing) => {
    setCameraNotice(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraNotice(
        'Este navegador no permite acceder a la cámara. Sube una imagen desde tu dispositivo.'
      );
      return;
    }

    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: requestedFacing } },
        audio: false,
      });
      cameraStreamRef.current = stream;
      setCameraFacing(requestedFacing);
      setCameraActive(true);
    } catch (err: any) {
      const errName = String(err?.name || '');
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setCameraNotice(
          'Permiso de cámara denegado. Autoriza el acceso en tu navegador para capturar fotos.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraNotice('No se detectó ninguna cámara disponible en este dispositivo.');
      } else if (errName === 'NotReadableError') {
        setCameraNotice('La cámara está siendo usada por otra aplicación.');
      } else {
        setCameraNotice('No se pudo abrir la cámara en este dispositivo.');
      }
      stopCamera();
    }
  };

  const captureCameraFrame = async (): Promise<{
    dataUrl: string;
    codes: Array<{ format: string; rawValue: string }>;
  } | null> => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraNotice('La cámara aún está iniciando el cuadro de video. Intenta de nuevo.');
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const capturedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const codes = await detectBarcodesFromSource(canvas);

    setFileDataUrl(capturedDataUrl);
    setTextContent('');
    setFileName(
      `captura-camara-${new Date()
        .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        .replace(/:/g, '-')}.jpg`
    );
    setFileMeta(`${canvas.width}×${canvas.height} px · Cámara`);
    setDetectedCodes(codes);

    return { dataUrl: capturedDataUrl, codes };
  };

  const runServerAnalysis = async (overrides?: {
    overrideFileDataUrl?: string;
    overrideFileName?: string;
    overrideTextContent?: string;
    overrideAudioDataUrl?: string;
    overrideDetectedCodes?: Array<{ format: string; rawValue: string }>;
    overridePrompt?: string;
    overrideToolMode?: GiaToolId;
  }): Promise<string | null> => {
    const payloadFileDataUrl = overrides?.overrideFileDataUrl ?? fileDataUrl;
    const payloadFileName = overrides?.overrideFileName ?? fileName;
    const payloadTextContent = overrides?.overrideTextContent ?? textContent;
    const payloadAudioDataUrl = overrides?.overrideAudioDataUrl;
    const payloadCodes = overrides?.overrideDetectedCodes ?? detectedCodes;
    const payloadPrompt = (overrides?.overridePrompt ?? prompt).trim();

    if (
      !payloadFileDataUrl &&
      !payloadTextContent &&
      !payloadAudioDataUrl &&
      !payloadPrompt &&
      payloadCodes.length === 0
    ) {
      setAnalysisError(
        'Sube una imagen o archivo, captura una foto con permiso de cámara o escribe/dicta una consulta antes de analizar.'
      );
      return null;
    }

    activeAnalysisAbortRef.current?.abort();
    const controller = new AbortController();
    activeAnalysisAbortRef.current = controller;
    analysisCancelledByUserRef.current = false;
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch('/api/gia/muse-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: payloadPrompt,
          mode: eyeMode,
          toolMode: overrides?.overrideToolMode,
          soulMd: soulEnabled ? soulMd : undefined,
          memoryContext: activeMemoryContext || undefined,
          fileDataUrl: payloadFileDataUrl || undefined,
          fileName: payloadFileName || undefined,
          textContent: payloadTextContent || undefined,
          audioDataUrl: payloadAudioDataUrl || undefined,
          detectedCodes: payloadCodes,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setAnalysisError(
          data?.error ||
            `El servidor devolvió un error (${response.status}) al intentar analizar con GIA.`
        );
        return null;
      }

      const resultText = String(data?.analysis || '').trim();
      if (!resultText) {
        setAnalysisError('La IA no devolvió contenido para esta solicitud.');
        return null;
      }

      const modelUsed = String(data?.model || 'gemini-3.5-flash-lite');
      const whenIso = String(data?.timestamp || new Date().toISOString());

      setAnalysisResult(resultText);
      setAnalysisModel(modelUsed);
      setAnalysisTimestamp(whenIso);

      const thumb = payloadFileDataUrl
        ? await createCompactThumbnail(payloadFileDataUrl)
        : undefined;

      const entry: MuseHistoryItem = {
        id: `gia-${Date.now()}`,
        mode: overrides?.overrideToolMode || eyeMode,
        prompt: payloadPrompt,
        fileName: payloadFileName || undefined,
        fileType: payloadAudioDataUrl
          ? 'Audio de micrófono'
          : payloadTextContent
            ? 'Texto / Código'
            : payloadFileDataUrl
              ? payloadFileDataUrl.startsWith('data:application/pdf')
                ? 'PDF'
                : 'Imagen'
              : 'Consulta',
        detectedCodes: payloadCodes,
        analysis: resultText,
        model: modelUsed,
        createdAt: whenIso,
        previewThumb: thumb,
      };

      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, 40);
        saveHistory(updated);
        return updated;
      });

      return resultText;
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setAnalysisError(
          analysisCancelledByUserRef.current
            ? 'Análisis cancelado por el usuario.'
            : 'La solicitud superó el tiempo límite de 30 segundos sin respuesta del servidor.'
        );
      } else {
        setAnalysisError(
          'No se pudo conectar con el servidor de IA. Verifica tu conexión e inténtalo de nuevo.'
        );
      }
      return null;
    } finally {
      window.clearTimeout(timeoutId);
      if (activeAnalysisAbortRef.current === controller) {
        activeAnalysisAbortRef.current = null;
      }
      setIsAnalyzing(false);
    }
  };

  const handleSendChat = async () => {
    const cleanText = chatInput.trim();
    if (!cleanText || chatSending) return;

    setChatError(null);
    const userMsg: GiaChatMessage = {
      id: `chat-u-${Date.now()}`,
      role: 'user',
      text: cleanText,
      createdAt: new Date().toISOString(),
    };

    const nextThread = [...chatMessages, userMsg];
    setChatMessages(nextThread);
    saveChatMessages(nextThread);
    setChatInput('');

    chatAbortRef.current?.abort();
    const controller = new AbortController();
    chatAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);
    setChatSending(true);

    try {
      const response = await fetch('/api/gia/muse-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: cleanText,
          mode: 'chat',
          soulMd: soulEnabled ? soulMd : undefined,
          memoryContext: activeMemoryContext || undefined,
          conversationHistory: chatMessages.slice(-8).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.analysis) {
        const errMsg =
          data?.error ||
          `Error del servidor (${response.status}) al consultar Solaris GAMETA Core.`;
        setChatError(errMsg);
        const failItem: GiaChatMessage = {
          id: `chat-e-${Date.now()}`,
          role: 'assistant',
          text: errMsg,
          createdAt: new Date().toISOString(),
          error: true,
        };
        const withFail = [...nextThread, failItem];
        setChatMessages(withFail);
        saveChatMessages(withFail);
        return;
      }

      const modelUsed = String(data?.model || 'gemini-3.5-flash-lite');
      setAnalysisModel(modelUsed);

      const aiMsg: GiaChatMessage = {
        id: `chat-a-${Date.now()}`,
        role: 'assistant',
        text: String(data.analysis).trim(),
        createdAt: String(data.timestamp || new Date().toISOString()),
        model: modelUsed,
      };
      const updated = [...nextThread, aiMsg];
      setChatMessages(updated);
      saveChatMessages(updated);

      const histEntry: MuseHistoryItem = {
        id: `gia-chat-${Date.now()}`,
        mode: 'chat',
        prompt: cleanText,
        fileType: 'Chat GIA',
        detectedCodes: [],
        analysis: aiMsg.text,
        model: modelUsed,
        createdAt: aiMsg.createdAt,
      };
      setHistory((prev) => {
        const h = [histEntry, ...prev].slice(0, 40);
        saveHistory(h);
        return h;
      });
    } catch (err: any) {
      const msg =
        err?.name === 'AbortError'
          ? 'La consulta de chat superó los 30 segundos sin respuesta del servidor.'
          : 'No se pudo conectar con Solaris GAMETA Core en el servidor.';
      setChatError(msg);
    } finally {
      window.clearTimeout(timeoutId);
      if (chatAbortRef.current === controller) {
        chatAbortRef.current = null;
      }
      setChatSending(false);
    }
  };

  const handleCaptureAndAnalyze = async () => {
    const captured = await captureCameraFrame();
    if (captured) {
      await runServerAnalysis({
        overrideFileDataUrl: captured.dataUrl,
        overrideDetectedCodes: captured.codes,
      });
    }
  };

  const handleStartMicrophone = async (target: 'chat' | 'ojo' = 'ojo') => {
    setMicNotice(null);
    setMicTarget(target);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicNotice('Este navegador no permite solicitar acceso al micrófono.');
      return;
    }

    stopMicrophone();

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
    } catch (err: any) {
      const errName = String(err?.name || '');
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setMicNotice(
          'Permiso de micrófono denegado. Autoriza el micrófono en el navegador para dictar.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setMicNotice('No se encontró ningún micrófono disponible en este dispositivo.');
      } else {
        setMicNotice('No se pudo activar el micrófono.');
      }
      return;
    }

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;

    if (SpeechRecognitionCtor) {
      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.lang = 'es-MX';
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onresult = (event: any) => {
          let chunk = '';
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            if (event.results[i]?.isFinal && event.results[i][0]?.transcript) {
              chunk += `${event.results[i][0].transcript} `;
            }
          }
          if (chunk.trim()) {
            const cleanChunk = chunk.trim();
            if (target === 'chat') {
              setChatInput((prev) => (prev ? `${prev.trim()} ${cleanChunk}` : cleanChunk));
            } else {
              setPrompt((prev) => (prev ? `${prev.trim()} ${cleanChunk}` : cleanChunk));
            }
          }
        };

        recognition.onerror = (event: any) => {
          if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
            setMicNotice('El dictado por voz fue bloqueado por los permisos del navegador.');
            stopMicrophone();
          } else if (event?.error === 'no-speech') {
            setMicNotice('No se detectó voz; sigue hablando o detén el micrófono.');
          } else {
            setMicNotice(`Dictado detenido (${String(event?.error || 'error de voz')}).`);
            stopMicrophone();
          }
        };

        recognition.onend = () => {
          if (micStreamRef.current) stopMicrophone();
        };

        recognitionRef.current = recognition;
        recognition.start();
        setMicActive(true);
        setMicModeLabel('Dictado de voz en vivo');
        return;
      } catch {
        // Fallback to MediaRecorder below
      }
    }

    if (typeof MediaRecorder !== 'undefined') {
      try {
        audioChunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          audioChunksRef.current = [];
          if (blob.size > 0) {
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                setPrimaryTab('ojo');
                void runServerAnalysis({
                  overrideAudioDataUrl: reader.result,
                  overrideFileName: 'dictado-microfono.webm',
                });
              }
            };
            reader.readAsDataURL(blob);
          }
        };

        recorder.start();
        setMicActive(true);
        setMicModeLabel('Grabando audio real (al detener se envía a GIA)');
      } catch {
        stopMicrophone();
        setMicNotice('Tu navegador no soporta dictado ni grabación de audio.');
      }
    } else {
      stopMicrophone();
      setMicNotice('Tu navegador no soporta SpeechRecognition ni MediaRecorder.');
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setAnalysisError(null);
    setBarcodeNotice(null);
    setDetectedCodes([]);

    const lower = file.name.toLowerCase();
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf' || lower.endsWith('.pdf');
    const isTextLike =
      file.type.startsWith('text/') ||
      /\.(txt|md|json|csv|log|xml|html|js|ts|tsx|py|java|css)$/i.test(lower);

    if (file.size > 10 * 1024 * 1024) {
      setAnalysisError('El archivo supera 10 MB. Selecciona una imagen o archivo más liviano.');
      return;
    }

    if (isImage) {
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === 'string') {
          const optimized = await compressImageIfNeeded(reader.result);
          setFileDataUrl(optimized);
          setTextContent('');
          setFileName(file.name);
          setFileMeta(`${formatBytes(file.size)} · Imagen`);
          void scanUploadedImageBarcodes(optimized);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    if (isPdf) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFileDataUrl(reader.result);
          setTextContent('');
          setFileName(file.name);
          setFileMeta(`${formatBytes(file.size)} · PDF`);
          setEyeMode('document');
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    if (isTextLike) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFileDataUrl('');
          setTextContent(reader.result.slice(0, 30000));
          setFileName(file.name);
          setFileMeta(`${formatBytes(file.size)} · Texto/Código`);
        }
      };
      reader.readAsText(file);
      return;
    }

    setAnalysisError(
      'Tipo de archivo no compatible. Usa imágenes (JPG, PNG, WEBP, GIF), PDF o archivos de texto/código.'
    );
  };

  const handleClearAttachment = () => {
    setFileDataUrl('');
    setTextContent('');
    setFileName('');
    setFileMeta('');
    setDetectedCodes([]);
    setBarcodeNotice(null);
  };

  const handleAddMemoryNote = (title: string, content: string, pinned: boolean) => {
    const newNote: GiaMemoryNote = {
      id: `mem-${Date.now()}`,
      title,
      content,
      pinned,
      createdAt: new Date().toISOString(),
    };
    setMemoryNotes((prev) => {
      const updated = [newNote, ...prev].slice(0, 50);
      saveMemoryNotes(updated);
      return updated;
    });
  };

  const handleTogglePinMemory = (id: string) => {
    setMemoryNotes((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
      saveMemoryNotes(updated);
      return updated;
    });
  };

  const handleDeleteMemoryNote = (id: string) => {
    setMemoryNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      saveMemoryNotes(updated);
      return updated;
    });
  };

  const handleClearMemoryNotes = () => {
    setMemoryNotes([]);
    saveMemoryNotes([]);
  };

  const handleSaveSoulMd = (next: string) => {
    setSoulMd(next);
    saveSoulMd(next);
  };

  const handleToggleSoulEnabled = (val: boolean) => {
    setSoulEnabled(val);
    try {
      localStorage.setItem(SOUL_ENABLED_KEY, JSON.stringify(val));
    } catch {
      // Ignore storage error
    }
  };

  const handleSaveArtifact = (artifact: GiaArtifactItem) => {
    setArtifacts((prev) => {
      const updated = [artifact, ...prev].slice(0, 40);
      saveArtifacts(updated);
      return updated;
    });
  };

  const handleDeleteArtifact = (id: string) => {
    setArtifacts((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      saveArtifacts(updated);
      return updated;
    });
  };

  const handleClearArtifacts = () => {
    setArtifacts([]);
    saveArtifacts([]);
  };

  const handleRecordHistoryItem = (item: MuseHistoryItem) => {
    setHistory((prev) => {
      const updated = [item, ...prev].slice(0, 40);
      saveHistory(updated);
      return updated;
    });
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveHistory(updated);
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const handleLoadHistoryItem = (item: MuseHistoryItem) => {
    if (item.mode === 'chat') {
      setPrimaryTab('chat');
      setChatInput(item.prompt);
      return;
    }
    if (
      item.mode === 'scan' ||
      item.mode === 'ocr' ||
      item.mode === 'code' ||
      item.mode === 'codes' ||
      item.mode === 'document'
    ) {
      setEyeMode(item.mode);
    }
    setPrimaryTab('ojo');
    setPrompt(item.prompt);
    setDetectedCodes(item.detectedCodes || []);
    setAnalysisResult(item.analysis);
    setAnalysisModel(item.model);
    setAnalysisTimestamp(item.createdAt);
    setAnalysisError(null);
  };

  const systemStatusText =
    isAnalyzing || chatSending
      ? 'Analizando en servidor'
      : analysisError || chatError
        ? 'Aviso de servidor'
        : 'Núcleo listo';

  return (
    <section
      aria-label="GIA Scaner Muse AI - Solaris GAMETA Core"
      className="w-full max-w-6xl mx-auto space-y-4 text-neutral-100"
    >
      {/* Solaris GAMETA Core Obsidian & Gold-Orange HUD Header */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/35 bg-[#090704]/95 gia-hud-grid backdrop-blur-xl p-4 sm:p-5 shadow-[0_14px_44px_rgba(0,0,0,0.9),0_0_28px_rgba(245,158,11,0.12)]">
        {/* Subtle Gold-Orange HUD Corner Accents */}
        <div className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-amber-400/75 rounded-tl-xl" />
        <div className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-orange-400/75 rounded-tr-xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-orange-400/50 rounded-bl-xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-amber-400/50 rounded-br-xl" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-amber-700 p-[1.5px] shrink-0 shadow-[0_0_20px_rgba(245,158,11,0.35)]">
              <div className="w-full h-full rounded-[10px] bg-[#080603] flex items-center justify-center text-amber-300">
                <Scan className="w-5 h-5" />
              </div>
            </div>

            <div className="min-w-0 space-y-0.5">
              <h1
                className="text-base sm:text-xl font-bold tracking-tight text-amber-50 truncate"
                style={{ fontFamily: 'var(--font-cyber), var(--font-sans)' }}
              >
                Scaner Muse AI · Solaris GAMETA Core
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-300">
                <span className="text-amber-300 font-medium">GIA / GAMETA</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-neutral-200">{systemStatusText}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-neutral-400">{analysisModel}</span>
                {userLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-neutral-400 truncate max-w-[160px]">{userLabel}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onBack && (
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  stopMicrophone();
                  onBack();
                }}
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#151008] hover:bg-amber-500/15 border border-amber-500/35 text-amber-100 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-amber-400" />
                <span>Volver</span>
              </button>
            )}
          </div>
        </div>

        {/* 5 Primary Tabs: Chat · Ojo · Carpeta · Publicar · Laptop */}
        <div
          role="tablist"
          aria-label="Pestañas principales de Scaner Muse AI"
          className="mt-4 pt-3.5 border-t border-amber-500/20 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {PRIMARY_TABS.map((tab) => {
            const active = primaryTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPrimaryTab(tab.id)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  active
                    ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-black font-bold border-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.38)]'
                    : 'bg-[#120e08] text-neutral-300 border-amber-500/25 hover:border-amber-400/60 hover:text-amber-100'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Sections Strip: Acciones · Inteligencia · Memoria · soul.md · Historial */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {SECONDARY_SECTIONS.map((sec) => {
            const active = secondaryPanel === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() =>
                  setSecondaryPanel((prev) => (prev === sec.id ? 'none' : sec.id))
                }
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer border ${
                  active
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400'
                    : 'bg-[#0e0a06] text-neutral-400 border-amber-500/15 hover:border-amber-500/40 hover:text-amber-100'
                }`}
              >
                {sec.icon}
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* Unified Search Bar (wex + LDtel/bots) + superbots AI Globe */}
        <GametaUnifiedSearch
          onOpenWexContact={onOpenWexContact}
          onOpenLDtelChannel={onOpenLDtelChannel}
          onSendToGiaChat={(txt) => {
            setPrimaryTab('chat');
            setChatInput(txt);
          }}
        />
      </div>

      {/* Expandable Secondary Panel */}
      <GiaSecondaryPanelView
        activePanel={secondaryPanel}
        onClose={() => setSecondaryPanel('none')}
        onSwitchTab={(t) => setPrimaryTab(t)}
        onSelectEyeMode={(m) => setEyeMode(m)}
        onSelectTool={(tool) => setActiveTool(tool)}
        soulEnabled={soulEnabled}
        onToggleSoulEnabled={handleToggleSoulEnabled}
        memoryContextEnabled={memoryContextEnabled}
        onToggleMemoryContextEnabled={setMemoryContextEnabled}
        barcodeSupported={barcodeDetectorSupported}
        cameraApiSupported={cameraApiSupported}
        speechSupported={speechSupported}
        activeModel={analysisModel}
        memoryNotes={memoryNotes}
        onAddMemoryNote={handleAddMemoryNote}
        onTogglePinMemory={handleTogglePinMemory}
        onDeleteMemoryNote={handleDeleteMemoryNote}
        onClearMemoryNotes={handleClearMemoryNotes}
        onReuseTextInChat={(txt) => {
          setPrimaryTab('chat');
          setChatInput((prev) => (prev ? `${prev}\n${txt}` : txt));
        }}
        soulMd={soulMd}
        onSaveSoulMd={handleSaveSoulMd}
        history={history}
        onLoadHistoryItem={handleLoadHistoryItem}
        onDeleteHistoryItem={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
      />

      {/* TAB 1: CHAT */}
      {primaryTab === 'chat' && (
        <div className="rounded-2xl border border-amber-500/30 bg-[#0b0805]/95 backdrop-blur-xl p-4 sm:p-5 shadow-[0_12px_36px_rgba(0,0,0,0.85)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold text-amber-100 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span>Chat GAMETA / GIA</span>
              </h2>
              <p className="text-xs text-neutral-400">
                Conversación real en español ·{' '}
                {soulEnabled ? 'soul.md aplicado' : 'soul.md en pausa'} ·{' '}
                {memoryNotes.filter((n) => n.pinned).length} nota(s) de memoria activas
              </p>
            </div>
            {chatMessages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setChatMessages([]);
                  saveChatMessages([]);
                  setChatError(null);
                }}
                className="px-3 py-1.5 rounded-full bg-[#141009] hover:bg-neutral-800 border border-amber-500/25 text-xs text-neutral-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar chat</span>
              </button>
            )}
          </div>

          {/* Messages Container */}
          <div className="rounded-xl border border-amber-500/20 bg-[#070503] p-3.5 sm:p-4 min-h-[280px] max-h-[430px] overflow-y-auto space-y-3">
            {chatMessages.length === 0 ? (
              <div className="py-12 text-center space-y-2 max-w-md mx-auto">
                <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 mx-auto">
                  <Sparkles className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-amber-100">
                  Solaris GAMETA Core listo para conversar
                </p>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Escribe una consulta o dicta con micrófono. Las respuestas provienen directamente del servidor sin mensajes simulados.
                </p>
              </div>
            ) : (
              chatMessages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[78%] rounded-2xl p-3.5 text-sm leading-relaxed space-y-2 ${
                        msg.error
                          ? 'bg-rose-950/50 border border-rose-500/45 text-rose-100'
                          : isUser
                            ? 'bg-gradient-to-br from-amber-500/25 to-orange-600/20 border border-amber-400/45 text-amber-50 rounded-tr-sm'
                            : 'bg-[#141009] border border-amber-500/25 text-neutral-100 rounded-tl-sm'
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words">{msg.text}</div>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[11px] text-neutral-400">
                        <span className="font-mono">
                          {isUser ? 'Tú' : msg.model || 'GIA'} ·{' '}
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {!msg.error && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await navigator.clipboard?.writeText(msg.text);
                                setCopiedMsgId(msg.id);
                                window.setTimeout(() => setCopiedMsgId(null), 1500);
                              }}
                              className="hover:text-amber-300 cursor-pointer flex items-center gap-1"
                              title="Copiar mensaje"
                            >
                              {copiedMsgId === msg.id ? (
                                <Check className="w-3 h-3 text-amber-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>{copiedMsgId === msg.id ? 'Copiado' : 'Copiar'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleAddMemoryNote(
                                  isUser ? 'Consulta guardada' : 'Respuesta GIA',
                                  msg.text.slice(0, 500),
                                  true
                                )
                              }
                              className="hover:text-amber-300 cursor-pointer flex items-center gap-1"
                              title="Guardar en Memoria local"
                            >
                              <BookmarkPlus className="w-3 h-3" />
                              <span>Memoria</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {chatSending && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-[#141009] px-4 py-3 text-xs text-amber-200">
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
                  <span>Consultando Solaris GAMETA Core (máx. 30 s)...</span>
                </span>
                <button
                  type="button"
                  onClick={() => chatAbortRef.current?.abort()}
                  className="px-3 py-1 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-amber-500/30 text-amber-200 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {chatError && (
            <div className="rounded-xl border border-rose-500/45 bg-rose-950/35 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
              <span>{chatError}</span>
            </div>
          )}

          {micNotice && micTarget === 'chat' && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-300" />
              <span>{micNotice}</span>
            </div>
          )}

          {/* Chat Composer */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
            <div className="flex-1 flex items-center gap-2 rounded-2xl bg-[#141009] border border-amber-500/30 focus-within:border-amber-400 px-3 py-1.5">
              <textarea
                rows={2}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendChat();
                  }
                }}
                placeholder="Escribe tu mensaje para GIA · Solaris GAMETA Core..."
                className="flex-1 bg-transparent py-1.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none resize-none"
              />
              {!micActive ? (
                <button
                  type="button"
                  onClick={() => void handleStartMicrophone('chat')}
                  className="p-2 rounded-full bg-[#0a0805] hover:bg-amber-500/15 border border-amber-500/30 text-amber-300 cursor-pointer shrink-0"
                  title="Dictar con micrófono (pide permiso explícito)"
                  aria-label="Dictar mensaje con micrófono"
                >
                  <Mic className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopMicrophone}
                  className="p-2 rounded-full bg-amber-500/25 border border-amber-400 text-amber-200 cursor-pointer shrink-0"
                  title="Detener micrófono"
                  aria-label="Detener micrófono"
                >
                  <MicOff className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={chatSending || !chatInput.trim()}
              onClick={() => void handleSendChat()}
              className="min-h-[46px] px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:brightness-110 disabled:opacity-45 text-black font-bold text-xs sm:text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shadow-[0_0_20px_rgba(245,158,11,0.3)]"
            >
              {chatSending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{chatSending ? 'Enviando...' : 'Enviar'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: OJO (Escaneo visual, Texto/OCR, Código, QR/Códigos, Documento + Cámara/Mic bajo permiso) */}
      {primaryTab === 'ojo' && (
        <div className="space-y-4">
          {/* Sub-modes inside Ojo */}
          <div className="flex flex-wrap items-center gap-2">
            {EYE_MODE_OPTIONS.map((opt) => {
              const active = eyeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEyeMode(opt.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer border transition-all ${
                    active
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400 shadow-[0_0_14px_rgba(245,158,11,0.22)]'
                      : 'bg-[#120e08] text-neutral-300 border-amber-500/20 hover:border-amber-400/50 hover:text-white'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Laser Scanner Viewport + Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl border border-amber-500/30 bg-[#0b0805]/95 backdrop-blur-xl p-5 space-y-4 shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-amber-100 flex items-center gap-2">
                    <Scan className="w-4 h-4 text-amber-400" />
                    <span>Escáner visual, OCR y códigos</span>
                  </h2>
                  <span className="text-xs text-neutral-400">
                    {barcodeDetectorSupported
                      ? 'BarcodeDetector disponible'
                      : 'BarcodeDetector no disponible en este navegador'}
                  </span>
                </div>

                {/* Sensor / Upload Action Pills (explicit user click only) */}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,application/pdf,.txt,.md,.json,.csv,.log,.xml,.html,.js,.ts,.tsx,.py,.java,.css"
                    onChange={handleFileSelected}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[42px] px-4 py-2 rounded-full bg-[#151009] hover:bg-amber-500/15 border border-amber-500/35 text-amber-200 text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-amber-400" />
                    <span>Subir imagen o archivo</span>
                  </button>

                  {!cameraActive ? (
                    <button
                      type="button"
                      onClick={() => void handleActivateCamera(cameraFacing)}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-[#151009] hover:bg-orange-500/15 border border-orange-500/40 text-orange-200 text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      <Camera className="w-4 h-4 text-orange-400" />
                      <span>Activar cámara</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-rose-950/70 hover:bg-rose-900 border border-rose-400/60 text-rose-200 text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      <CameraOff className="w-4 h-4" />
                      <span>Detener cámara</span>
                    </button>
                  )}

                  {!micActive ? (
                    <button
                      type="button"
                      onClick={() => void handleStartMicrophone('ojo')}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-[#151009] hover:bg-amber-500/15 border border-amber-500/35 text-amber-200 text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      <Mic className="w-4 h-4 text-amber-400" />
                      <span>Dictar con micrófono</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopMicrophone}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400 text-amber-200 text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      <MicOff className="w-4 h-4" />
                      <span>Detener micrófono</span>
                    </button>
                  )}
                </div>

                {cameraNotice && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                    <span>{cameraNotice}</span>
                  </div>
                )}

                {micNotice && micTarget === 'ojo' && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                    <span>{micNotice}</span>
                  </div>
                )}

                {micActive && micModeLabel && (
                  <div className="rounded-xl border border-amber-400/45 bg-[#141009] px-3.5 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-2">
                    <span>{micModeLabel}</span>
                    <button
                      type="button"
                      onClick={stopMicrophone}
                      className="text-xs font-semibold text-amber-300 underline cursor-pointer"
                    >
                      Detener
                    </button>
                  </div>
                )}

                {/* Animated Laser HUD Reticle Viewport (Camera active) */}
                {cameraActive && (
                  <div className="rounded-xl overflow-hidden border border-amber-400/50 bg-[#050402] space-y-2.5 p-3">
                    <div className="relative rounded-lg overflow-hidden bg-black aspect-video max-h-80 flex items-center justify-center border border-amber-500/25">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-contain"
                      />
                      {/* Animated Gold-Orange Laser Scan Overlay */}
                      <div className="pointer-events-none absolute inset-0 gia-hud-grid opacity-55" />
                      <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="gia-laser-beam w-full h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_16px_rgba(245,158,11,0.9)]" />
                      </div>
                      <div className="pointer-events-none absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-amber-400/90" />
                      <div className="pointer-events-none absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-amber-400/90" />
                      <div className="pointer-events-none absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-amber-400/90" />
                      <div className="pointer-events-none absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-amber-400/90" />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void captureCameraFrame()}
                        className="min-h-[40px] px-4 py-2 rounded-full bg-[#151009] hover:bg-amber-500/15 border border-amber-400/50 text-amber-200 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Capturar foto</span>
                      </button>

                      <button
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() => void handleCaptureAndAnalyze()}
                        className="min-h-[40px] px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:brightness-110 text-black font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Capturar y analizar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleActivateCamera(
                            cameraFacing === 'environment' ? 'user' : 'environment'
                          )
                        }
                        className="min-h-[40px] px-3.5 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Cambiar cámara</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Uploaded / Captured File Preview with Solaris Scanner HUD */}
                {(fileDataUrl || textContent) && (
                  <div className="rounded-xl border border-amber-500/30 bg-[#120e08] p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#080603] border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
                          {fileDataUrl.startsWith('data:image/') ? (
                            <ImageIcon className="w-4 h-4" />
                          ) : (
                            <FileText className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {fileName || 'Archivo adjunto'}
                          </div>
                          <div className="text-[11px] text-neutral-400">{fileMeta}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearAttachment}
                        className="px-3 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs text-neutral-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Quitar</span>
                      </button>
                    </div>

                    {fileDataUrl.startsWith('data:image/') && (
                      <div className="relative rounded-lg overflow-hidden bg-black border border-amber-500/30 max-h-72 flex items-center justify-center">
                        <img
                          src={fileDataUrl}
                          alt={fileName || 'Imagen seleccionada'}
                          referrerPolicy="no-referrer"
                          className="max-h-72 w-auto object-contain"
                        />
                        {isAnalyzing && (
                          <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <div className="gia-laser-beam w-full h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_16px_rgba(245,158,11,0.95)]" />
                          </div>
                        )}
                      </div>
                    )}

                    {textContent && (
                      <pre className="rounded-lg bg-[#080603] border border-amber-500/20 p-3 text-xs font-mono text-amber-100 max-h-40 overflow-auto whitespace-pre-wrap">
                        {textContent.slice(0, 1200)}
                        {textContent.length > 1200 ? '\n…' : ''}
                      </pre>
                    )}

                    {fileDataUrl.startsWith('data:image/') && !barcodeDetectorSupported && (
                      <p className="text-xs text-neutral-400">
                        Tu navegador no incluye BarcodeDetector; pulsa «Analizar con GIA» para que el modelo lea códigos visibles.
                      </p>
                    )}

                    {barcodeNotice && <p className="text-xs text-amber-300">{barcodeNotice}</p>}

                    {detectedCodes.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-amber-300">
                          Códigos detectados ({detectedCodes.length})
                        </div>
                        {detectedCodes.map((code, idx) => (
                          <div
                            key={`${code.format}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-lg bg-[#080603] border border-amber-500/30 px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="text-amber-300 font-mono mr-2">{code.format}</span>
                              <span className="text-white font-mono break-all">{code.rawValue}</span>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await navigator.clipboard?.writeText(code.rawValue);
                                setCopiedCodeValue(code.rawValue);
                                window.setTimeout(() => setCopiedCodeValue(null), 1600);
                              }}
                              className="px-2.5 py-1 rounded-full bg-[#151009] border border-amber-500/30 text-amber-200 text-xs flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              {copiedCodeValue === code.rawValue ? (
                                <Check className="w-3.5 h-3.5 text-amber-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>{copiedCodeValue === code.rawValue ? 'Copiado' : 'Copiar'}</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Idle Laser Scanner Visual Strip when no file or camera is open */}
                {!cameraActive && !fileDataUrl && !textContent && (
                  <div className="relative overflow-hidden rounded-xl border border-amber-500/20 bg-[#070503] gia-hud-grid px-4 py-6 text-center space-y-1.5">
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                      <div className="gia-laser-beam w-full h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/80 to-transparent shadow-[0_0_12px_rgba(245,158,11,0.75)]" />
                    </div>
                    <p className="relative text-xs font-semibold text-amber-200">
                      Retícula óptica preparada · Modo: {EYE_MODE_OPTIONS.find((e) => e.id === eyeMode)?.label}
                    </p>
                    <p className="relative text-xs text-neutral-400">
                      Sube una imagen, PDF o código, o activa la cámara con tu permiso para iniciar el escaneo.
                    </p>
                  </div>
                )}

                {/* Prompt Input + Submit */}
                <div className="space-y-2.5">
                  <label htmlFor="gia-muse-prompt" className="block text-xs font-semibold text-neutral-300">
                    Instrucción para el escáner Ojo
                  </label>
                  <textarea
                    id="gia-muse-prompt"
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe qué necesitas analizar, extraer o revisar de tu imagen, código o documento..."
                    className="w-full rounded-xl bg-[#090704] border border-amber-500/25 focus:border-amber-400 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-neutral-400">
                      Procesamiento real en servidor · Sin datos simulados
                    </span>
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => void runServerAnalysis()}
                      className="min-h-[42px] px-5 py-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-black font-bold text-xs sm:text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:brightness-110 transition-all"
                    >
                      {isAnalyzing ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>{isAnalyzing ? 'Analizando...' : 'Analizar con GIA'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Result + Quick History */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl border border-amber-500/30 bg-[#0b0805]/95 backdrop-blur-xl p-5 space-y-3 shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-amber-100 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Resultado del análisis</span>
                  </h2>
                  {analysisResult && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard?.writeText(analysisResult);
                          setCopiedResult(true);
                          window.setTimeout(() => setCopiedResult(false), 1800);
                        }}
                        className="px-3 py-1 rounded-full bg-[#151009] hover:bg-amber-500/15 border border-amber-500/30 text-xs text-amber-200 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedResult ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedResult ? 'Copiado' : 'Copiar'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          triggerTextDownload(
                            `gia-ojo-${Date.now()}.txt`,
                            analysisResult,
                            'text/plain'
                          )
                        }
                        className="px-3 py-1 rounded-full bg-[#151009] hover:bg-amber-500/15 border border-amber-500/30 text-xs text-amber-200 flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>.txt</span>
                      </button>
                    </div>
                  )}
                </div>

                {analysisError && (
                  <div className="rounded-xl border border-rose-500/45 bg-rose-950/35 p-3.5 text-xs text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                    <span>{analysisError}</span>
                  </div>
                )}

                {isAnalyzing && (
                  <div className="rounded-xl border border-amber-500/25 bg-[#120e08] p-6 text-center space-y-3">
                    <RefreshCw className="w-6 h-6 text-amber-400 animate-spin mx-auto" />
                    <p className="text-xs text-neutral-300">
                      Consultando Solaris GAMETA Core en el servidor (máx. 30 s)...
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        analysisCancelledByUserRef.current = true;
                        activeAnalysisAbortRef.current?.abort();
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-amber-500/30 text-xs text-amber-200 cursor-pointer"
                    >
                      Cancelar solicitud
                    </button>
                  </div>
                )}

                {!isAnalyzing && !analysisResult && !analysisError && (
                  <div className="rounded-xl border border-dashed border-amber-500/25 bg-[#080603] p-6 text-center space-y-1.5">
                    <p className="text-sm font-semibold text-amber-100">
                      Aún no has ejecutado un escaneo
                    </p>
                    <p className="text-xs text-neutral-400">
                      Sube una imagen o archivo, activa la cámara para capturar una foto o escribe una consulta para ver aquí el resultado real.
                    </p>
                  </div>
                )}

                {!isAnalyzing && analysisResult && (
                  <div className="space-y-2.5">
                    <div className="text-xs text-neutral-400 flex flex-wrap items-center gap-1.5 font-mono">
                      <span>{analysisModel}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {analysisTimestamp
                          ? new Date(analysisTimestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : ''}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#080603] border border-amber-500/20 p-4 text-sm text-neutral-100 leading-relaxed whitespace-pre-wrap max-h-[380px] overflow-y-auto">
                      {analysisResult}
                    </div>
                  </div>
                )}
              </div>

              {/* Compact Local History Card */}
              <div className="rounded-2xl border border-amber-500/30 bg-[#0b0805]/95 backdrop-blur-xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-amber-100 flex items-center gap-2">
                    <History className="w-4 h-4 text-orange-400" />
                    <span>Historial real ({history.length})</span>
                  </h2>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="px-3 py-1 rounded-full bg-[#151009] hover:bg-neutral-800 border border-amber-500/25 text-xs text-neutral-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Limpiar</span>
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-amber-500/25 bg-[#080603] p-5 text-center space-y-1">
                    <p className="text-xs font-semibold text-neutral-200">Tu historial está vacío</p>
                    <p className="text-xs text-neutral-400">
                      Cada análisis real que realices se guardará aquí localmente.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                    {history.slice(0, 8).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-amber-500/20 bg-[#120e08] p-2.5 flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => handleLoadHistoryItem(item)}
                          className="text-left flex-1 min-w-0 cursor-pointer group flex items-center gap-2"
                        >
                          {item.previewThumb && (
                            <img
                              src={item.previewThumb}
                              alt={item.fileName || 'Miniatura'}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-lg object-cover border border-amber-500/30 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-amber-50 group-hover:text-amber-300 truncate">
                              {item.fileName || item.prompt || 'Análisis GIA'}
                            </div>
                            <div className="text-[11px] text-neutral-400">
                              {item.fileType || item.mode}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteHistoryItem(item.id)}
                          aria-label="Eliminar del historial"
                          className="p-1.5 rounded-full text-neutral-400 hover:text-rose-300 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CARPETA (Archivos, resultados e historial local) */}
      {primaryTab === 'carpeta' && (
        <GiaCarpetaView
          artifacts={artifacts}
          history={history}
          onDeleteArtifact={handleDeleteArtifact}
          onClearArtifacts={handleClearArtifacts}
          onDeleteHistoryItem={handleDeleteHistoryItem}
          onClearHistory={handleClearHistory}
          onLoadHistoryItem={handleLoadHistoryItem}
          onPrepareInPublicar={(title, content) => {
            setDraftTitle(title);
            setDraftContent(content);
            setPrimaryTab('publicar');
          }}
        />
      )}

      {/* TAB 4: PUBLICAR (Preparación / vista previa interna únicamente — NO publica ni comparte) */}
      {primaryTab === 'publicar' && (
        <GiaPublicarPrepView
          initialTitle={draftTitle}
          initialContent={draftContent}
          artifacts={artifacts}
          history={history}
        />
      )}

      {/* TAB 5: LAPTOP (Panel de trabajo, código y las 5 herramientas) */}
      {primaryTab === 'laptop' && (
        <GiaLaptopToolsPanel
          activeTool={activeTool}
          onSelectTool={setActiveTool}
          soulMd={soulMd}
          soulEnabled={soulEnabled}
          memoryContext={activeMemoryContext}
          onSaveArtifact={handleSaveArtifact}
          onRecordHistory={handleRecordHistoryItem}
          cameraActive={cameraActive}
          cameraPreviewUrl={fileDataUrl}
          cameraPreviewName={fileName}
          onActivateCameraFromTool={() => {
            setPrimaryTab('ojo');
            void handleActivateCamera(cameraFacing);
          }}
          onCaptureAndDescribeCamera={async () => {
            const captured = await captureCameraFrame();
            if (!captured) return null;
            return runServerAnalysis({
              overrideFileDataUrl: captured.dataUrl,
              overrideDetectedCodes: captured.codes,
              overridePrompt: 'Describe detalladamente esta fotografía de cámara.',
              overrideToolMode: 'camera-describe',
            });
          }}
        />
      )}
    </section>
  );
};

export default ScanerMuseAiView;
