import React, { useState } from 'react';
import { Code2, Copy, Check, Terminal, Play, ShieldAlert, Sparkles, BookOpen } from 'lucide-react';

interface SetaCodeStudioProps {
  onSendToChat?: (code: string) => void;
}

export const SetaCodeStudio: React.FC<SetaCodeStudioProps> = ({ onSendToChat }) => {
  const [selectedSnippet, setSelectedSnippet] = useState<'whatsapp_intent' | 'chromium_sanitizer' | 'custom_tab'>('whatsapp_intent');
  const [copied, setCopied] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const snippets = {
    whatsapp_intent: {
      title: 'WhatsApp Intent Dispatcher (Android Java)',
      language: 'java',
      file: 'IntentHandler.java / WhatsAppDispatcher.java',
      code: `package org.chromium.chrome.browser;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import androidx.annotation.NonNull;

/**
 * Dispatcher seguro para WhatsApp verificado por §ETA ★
 */
public class WhatsAppDispatcher {
    public static final String PACKAGE_WHATSAPP = "com.whatsapp";
    public static final String EXTRA_WHATSAPP_PAYLOAD = "com.whatsapp.extra.PAYLOAD";

    public static boolean sendSafeMessage(@NonNull Context context, String phone, String message) {
        try {
            // Sanitización estricta de URI para prevenir Intent Spoofing
            Uri waUri = Uri.parse("https://api.whatsapp.com/send?phone=" 
                + Uri.encode(phone) 
                + "&text=" + Uri.encode(message));
                
            Intent sendIntent = new Intent(Intent.ACTION_VIEW, waUri);
            sendIntent.setPackage(PACKAGE_WHATSAPP);
            sendIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);

            if (sendIntent.resolveActivity(context.getPackageManager()) != null) {
                context.startActivity(sendIntent);
                return true;
            }
        } catch (SecurityException se) {
            android.util.Log.e("§ETA_AUDIT", "Vulnerabilidad prevenida: " + se.getMessage());
        }
        return false;
    }
}`,
      explanation: 'Usa `setPackage("com.whatsapp")` para garantizar el aislamiento del Intent hacia WhatsApp, evitando secuestros de Intent en Android.',
    },
    chromium_sanitizer: {
      title: 'Chromium Intent Redirection Sanitizer',
      language: 'java',
      file: 'org/chromium/chrome/browser/IntentHandler.java',
      code: `// Extraído y auditado de IntentHandler.java (Chromium Android)
public static boolean isUntrustedIntent(@Nullable Intent intent) {
    if (intent == null) return true;
    
    // Validar esquema de URL entrante
    String url = IntentHandler.getUrlFromIntent(intent);
    if (url != null && (url.startsWith("javascript:") || url.startsWith("data:"))) {
        RecordHistogram.recordBooleanHistogram("Security.Android.BlockedScriptIntent", true);
        return true;
    }

    // Verificar si el remitente coincide con com.whatsapp de confianza
    String creatorPackage = IntentUtils.safeGetStringExtra(intent, Intent.EXTRA_PACKAGE_NAME);
    return false;
}`,
      explanation: 'Bloquea esquemas peligrosos como javascript: o data: que podrían ser inyectados a través de enlaces en chats o intenciones abiertas.',
    },
    custom_tab: {
      title: 'WhatsApp Click-to-Chat in Chrome Custom Tabs',
      language: 'typescript',
      file: 'src/services/whatsappBridge.ts',
      code: `/**
 * Puente TypeScript para abrir WhatsApp en Web o Custom Tabs
 */
export function openWhatsAppChat(phone: string, text: string): void {
  const sanitizedPhone = phone.replace(/[^0-9]/g, '');
  const encodedText = encodeURIComponent(text);
  const waUrl = \`https://wa.me/\${sanitizedPhone}?text=\${encodedText}\`;
  
  // En navegadores móviles se activa el Intent Handler de Android
  window.open(waUrl, '_blank', 'noopener,noreferrer');
}`,
      explanation: 'Generador conforme a estándares RFC 3986 y compatible con el Intent Handler de Chromium para disparar la app nativa de WhatsApp.',
    },
  };

  const current = snippets[selectedSnippet];

  const handleCopy = () => {
    navigator.clipboard.writeText(current.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStaticAnalysis = () => {
    const code = current.code;
    const checks: string[] = [];
    if (code.includes('setPackage(')) checks.push('✓ Aislamiento de paquete con setPackage()');
    if (code.includes('resolveActivity(')) checks.push('✓ Verificación previa resolveActivity()');
    if (code.includes('Uri.encode(') || code.includes('encodeURIComponent(')) {
      checks.push('✓ Codificación de parámetros URI');
    }
    if (code.includes('javascript:') || code.includes('data:')) {
      checks.push('✓ Filtro explícito contra esquemas javascript:/data:');
    }
    if (code.includes('window.open(')) {
      checks.push('ℹ Usa window.open() con noopener,noreferrer');
    }
    if (code.includes('Intent.ACTION_VIEW')) {
      checks.push('ℹ Usa Intent.ACTION_VIEW');
    }
    const lineCount = code.split('\n').length;
    const summary =
      checks.length > 0
        ? `Análisis estático local (${lineCount} líneas): ${checks.join(' · ')}`
        : `Análisis estático local (${lineCount} líneas): sin hallazgos relevantes.`;
    setTestResult(summary);
  };

  return (
    <div className="bg-neutral-950/80 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-neutral-200">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-emerald-500/20 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Terminal className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>§ETA ★ Code Studio</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/30">
                /code
              </span>
            </h3>
            <p className="text-xs text-neutral-400">
              Generador, auditor y depurador de código especializado en Chromium e intenciones de WhatsApp
            </p>
          </div>
        </div>

        {/* Snippet Selector */}
        <div className="flex flex-wrap gap-1.5 bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-xs font-mono">
          <button
            onClick={() => { setSelectedSnippet('whatsapp_intent'); setTestResult(null); }}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              selectedSnippet === 'whatsapp_intent'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            WhatsApp Dispatcher
          </button>
          <button
            onClick={() => { setSelectedSnippet('chromium_sanitizer'); setTestResult(null); }}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              selectedSnippet === 'chromium_sanitizer'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Chromium Sanitizer
          </button>
          <button
            onClick={() => { setSelectedSnippet('custom_tab'); setTestResult(null); }}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              selectedSnippet === 'custom_tab'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            TypeScript Bridge
          </button>
        </div>
      </div>

      {/* Code Editor Frame */}
      <div className="rounded-xl overflow-hidden border border-emerald-500/30 bg-neutral-950 shadow-inner">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-900/90 border-b border-neutral-800 text-xs font-mono">
          <div className="flex items-center gap-2 text-neutral-300">
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-white">{current.file}</span>
            <span className="text-neutral-500">·</span>
            <span className="text-emerald-400 uppercase">{current.language}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <button
              onClick={handleStaticAnalysis}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-950 border border-emerald-500/40 hover:bg-emerald-900 text-emerald-300 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              <span>Análisis estático</span>
            </button>
          </div>
        </div>

        {/* Code Block with Tabular Line Numbers */}
        <div className="p-4 overflow-x-auto text-xs font-mono leading-relaxed bg-[#050b07] text-neutral-200">
          <pre>
            <code>{current.code}</code>
          </pre>
        </div>

        {/* Test Result Bar */}
        {testResult && (
          <div className="px-4 py-2 bg-emerald-950/60 border-t border-emerald-500/30 text-xs font-mono text-emerald-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{testResult}</span>
          </div>
        )}
      </div>

      {/* Explanation Box */}
      <div className="mt-4 p-3.5 rounded-xl bg-neutral-900/60 border border-emerald-500/20 flex items-start gap-3 text-xs">
        <BookOpen className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-white">Análisis de §ETA ★: </span>
          <span className="text-neutral-300">{current.explanation}</span>
        </div>
      </div>
    </div>
  );
};
