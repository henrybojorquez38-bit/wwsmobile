import React, { useState } from 'react';
import { Download, Check, Copy, X, Smartphone, Monitor } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

const APP_BUTTON_GIF = '/pwa-button-icon.gif';
const APP_ICON_PNG = '/pwa-192x192.png';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  // Hide when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        return;
      }
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      {variant === 'card' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full p-3 rounded-2xl bg-gradient-to-r from-[#04180c] via-neutral-950 to-[#062111] hover:from-[#072614] hover:to-[#09321a] border border-[#00ff66]/60 hover:border-[#00ff66] transition-all flex items-center justify-between gap-3 shadow-[0_0_20px_rgba(0,255,102,0.22)] cursor-pointer group"
          title="Descargar / instalar Wesxapp / LDtel con este icono"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#00ff66]/80 bg-black shrink-0 shadow-[0_0_12px_rgba(0,255,102,0.4)]">
              <img
                src={APP_BUTTON_GIF}
                alt="Icono Wesxapp / LDtel"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white font-mono group-hover:text-[#00ff66] transition-colors truncate">
                Descargar app Wesxapp
              </div>
              <div className="text-[11px] text-emerald-300/85 truncate">
                Instala la página con este logo en tu pantalla
              </div>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-[#00ff66]/15 border border-[#00ff66]/50 flex items-center justify-center text-[#00ff66] shrink-0 group-hover:bg-[#00ff66] group-hover:text-black transition-colors">
            <Download className="w-4 h-4" />
          </div>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="px-2.5 py-1.5 rounded-xl bg-[#04190d] hover:bg-[#072a16] border border-[#00ff66]/60 hover:border-[#00ff66] text-emerald-200 hover:text-white font-mono text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_12px_rgba(0,255,102,0.28)] shrink-0"
          title="Descargar / instalar la página con este logo"
          aria-label="Descargar app Wesxapp"
        >
          <img
            src={APP_BUTTON_GIF}
            alt="Logo de descarga"
            className="w-6 h-6 rounded-lg object-cover border border-[#00ff66]/70 shrink-0"
          />
          <Download className="w-3.5 h-3.5 text-[#00ff66] shrink-0" />
          <span className="hidden sm:inline">Descargar</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[#00ff66]/55 bg-[#060f09] p-6 text-neutral-100 shadow-[0_0_40px_rgba(0,255,102,0.25)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#00ff66] bg-black shadow-[0_0_18px_rgba(0,255,102,0.45)] shrink-0">
                  <img
                    src={APP_BUTTON_GIF}
                    alt="Icono de la app Wesxapp / LDtel"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-mono">
                    Instalar Wesxapp
                  </h3>
                  <p className="text-xs text-emerald-300/90">
                    Se descargará con este icono
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="p-3.5 rounded-2xl bg-neutral-950 border border-emerald-500/30 text-xs text-neutral-200 space-y-2">
                <div className="flex items-center gap-2 font-mono font-bold text-emerald-300">
                  <Smartphone className="w-4 h-4" />
                  <span>En iPhone / iPad (Safari)</span>
                </div>
                <p className="leading-relaxed">
                  1. Toca el botón <strong className="text-white">Compartir</strong> en Safari.
                </p>
                <p className="leading-relaxed">
                  2. Elige <strong className="text-white">Agregar a pantalla de inicio</strong> y
                  pulsa <strong className="text-white">Agregar</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-neutral-200">
                <div className="p-3.5 rounded-2xl bg-neutral-950 border border-emerald-500/30 space-y-1.5">
                  <div className="flex items-center gap-2 font-mono font-bold text-emerald-300">
                    <Smartphone className="w-4 h-4" />
                    <span>Android (Chrome / Edge)</span>
                  </div>
                  <p className="leading-relaxed">
                    Abre el menú <strong className="text-white">⋮</strong> del navegador y toca{' '}
                    <strong className="text-white">Instalar aplicación</strong> o{' '}
                    <strong className="text-white">Agregar a pantalla principal</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-neutral-950 border border-emerald-500/30 space-y-1.5">
                  <div className="flex items-center gap-2 font-mono font-bold text-emerald-300">
                    <Monitor className="w-4 h-4" />
                    <span>Computadora (Chrome / Edge)</span>
                  </div>
                  <p className="leading-relaxed">
                    Pulsa el ícono <strong className="text-white">Instalar Wesxapp</strong> en la
                    barra de direcciones del navegador.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/70 border border-neutral-800 text-[11px] text-neutral-400">
              <img
                src={APP_ICON_PNG}
                alt="Vista previa icono instalado"
                className="w-8 h-8 rounded-lg object-cover border border-emerald-500/40 shrink-0"
              />
              <span className="leading-snug">
                Si abres esta app dentro de una vista previa, copia el enlace y ábrelo en tu
                navegador para instalarla directo.
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs font-mono flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Enlace copiado' : 'Copiar enlace'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 font-mono text-xs cursor-pointer"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
