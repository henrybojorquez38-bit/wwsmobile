import React, { useEffect, useRef, useState } from 'react';
import { Sliders, Play, Pause, Zap, Eye, RotateCcw, Sparkles, CircleDot, Activity, ShieldCheck } from 'lucide-react';
import { MatrixSettings } from '../../types';

interface MatrixBackgroundProps {
  settings: MatrixSettings;
  onUpdateSettings: (settings: Partial<MatrixSettings>) => void;
  showHud?: boolean;
}

export interface MatrixHudPanelProps {
  settings: MatrixSettings;
  onUpdateSettings: (settings: Partial<MatrixSettings>) => void;
  onClose?: () => void;
}

export const MatrixHudPanel: React.FC<MatrixHudPanelProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const [showMatrixRadar, setShowMatrixRadar] = useState(false);

  return (
    <div className="w-full sm:w-80 p-4 bg-neutral-950/95 backdrop-blur-xl border border-emerald-500/50 rounded-xl shadow-[0_0_25px_rgba(0,255,102,0.3)] text-xs font-mono text-neutral-200">
      <div className="flex items-start justify-between pb-3 border-b border-emerald-500/20 mb-3">
        <div className="flex items-center gap-2 text-emerald-400 font-semibold tracking-wide">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{showMatrixRadar ? 'MATRIX MONITOR // §ETA' : 'MATRIX CONTROL // §ETA'}</span>
        </div>
        {/* Columna derecha: botón x para cerrar y abajo el círculo con un punto en medio */}
        <div className="flex flex-col items-end gap-1.5">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-neutral-400 hover:text-white px-2 py-0.5 rounded text-xs hover:bg-neutral-800 transition-colors cursor-pointer"
              title="Cerrar cuadro"
            >
              ✕
            </button>
          )}
          {/* Círculo con punto en medio abajo de la x */}
          <button
            type="button"
            onClick={() => setShowMatrixRadar((prev) => !prev)}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
              showMatrixRadar
                ? 'bg-[#00ff66] text-black border-[#55ff99] shadow-[0_0_12px_#00ff66]'
                : 'bg-neutral-900 text-[#00ff66] border-emerald-500/40 hover:bg-neutral-800 hover:border-[#00ff66]'
            }`}
            title="Alternar monitor de telemetría del mismo tamaño del cuadro"
          >
            <CircleDot className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showMatrixRadar ? (
        /* Vista de telemetría y radar del mismo tamaño del cuadro */
        <div className="space-y-3">
          <div className="p-2.5 rounded-lg bg-neutral-900/90 border border-emerald-500/30 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                Estado del Flujo:
              </span>
              <span className="text-emerald-400 font-bold">
                {settings.paused ? 'PAUSADO' : 'ACTIVO'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">Paleta actual:</span>
              <span className="text-white font-bold capitalize">{settings.color}</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">Intensidad Neón:</span>
              <span className="text-emerald-300 font-bold uppercase">{settings.glow}</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">Circuitos Delta:</span>
              <span className={settings.showCircuits ? 'text-emerald-400 font-bold' : 'text-neutral-500'}>
                {settings.showCircuits ? 'CONECTADOS' : 'DESACTIVADOS'}
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-[11px] text-neutral-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Sincronización Matrix §ETA activa en Wesxapp / LDtel.</span>
          </div>

          <button
            type="button"
            onClick={() => setShowMatrixRadar(false)}
            className="w-full py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-black font-bold border border-emerald-500/40 text-[11px] transition-colors cursor-pointer text-center"
          >
            ← Volver a controles de velocidad y color
          </button>
        </div>
      ) : (
        <>
          {/* Speed Control */}
          <div className="mb-3">
        <div className="flex justify-between text-neutral-400 mb-1">
          <span>Velocidad de Lluvia</span>
          <span className="text-emerald-400 font-bold">{settings.speed}x</span>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {[0.6, 1.0, 1.8].map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => onUpdateSettings({ speed: s })}
              className={`py-1 rounded text-center transition-colors cursor-pointer ${
                settings.speed === s
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/60 font-bold'
                  : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-400'
              }`}
            >
              {s === 0.6 ? 'Tranquilo' : s === 1.0 ? 'Normal' : 'Turbo'}
            </button>
          ))}
        </div>
      </div>

      {/* Glow Mode */}
      <div className="mb-3">
        <div className="flex justify-between text-neutral-400 mb-1">
          <span>Intensidad de Neón</span>
          <span className="text-emerald-400 uppercase">{settings.glow}</span>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {(['subtle', 'vivid', 'ultra'] as const).map((g) => (
            <button
              type="button"
              key={g}
              onClick={() => onUpdateSettings({ glow: g })}
              className={`py-1 rounded text-center capitalize transition-colors cursor-pointer ${
                settings.glow === g
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/60 font-bold'
                  : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-400'
              }`}
            >
              {g === 'subtle' ? 'Suave' : g === 'vivid' ? 'Vívido' : 'Ultra'}
            </button>
          ))}
        </div>
      </div>

      {/* Color Theme */}
      <div className="mb-3">
        <div className="text-neutral-400 mb-1">Tonalidad Cyber</div>
        <div className="grid grid-cols-3 gap-1">
          {[
            { id: 'neon-green', name: 'Neón Verde', color: '#00ff66' },
            { id: 'cyber-emerald', name: 'Esmeralda', color: '#05ffa1' },
            { id: 'electric-cyan', name: 'Cian', color: '#00f0ff' },
          ].map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => onUpdateSettings({ color: c.id as any })}
              className={`flex items-center justify-center gap-1.5 py-1 rounded text-center transition-colors cursor-pointer ${
                settings.color === c.id
                  ? 'bg-neutral-800 border border-emerald-400 text-white font-bold'
                  : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-400'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
              <span className="truncate">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Circuit Board Toggle & Pause */}
      <div className="flex items-center justify-between pt-2 border-t border-emerald-500/20 text-xs">
        <button
          type="button"
          onClick={() => onUpdateSettings({ showCircuits: !settings.showCircuits })}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-colors cursor-pointer ${
            settings.showCircuits
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
              : 'bg-neutral-900 text-neutral-400'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Circuitos Delta</span>
        </button>

        <button
          type="button"
          onClick={() => onUpdateSettings({ paused: !settings.paused })}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-colors cursor-pointer ${
            settings.paused
              ? 'bg-amber-950 text-amber-300 border border-amber-500/50'
              : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
          }`}
        >
          {settings.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          <span>{settings.paused ? 'Reanudar' : 'Pausar'}</span>
        </button>
      </div>
        </>
      )}
    </div>
  );
};

export const MatrixBackground: React.FC<MatrixBackgroundProps> = ({
  settings,
  onUpdateSettings,
  showHud = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const circuitCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isHudOpen, setIsHudOpen] = useState(false);
  const mousePos = useRef<{ x: number; y: number; active: boolean }>({ x: -100, y: -100, active: false });

  // Get color hex based on mode
  const getColorPalette = () => {
    switch (settings.color) {
      case 'cyber-emerald':
        return {
          primary: '#05ffa1',
          head: '#e0fff4',
          faded: '#024028',
          circuit: 'rgba(5, 255, 161, 0.18)',
          glow: 'rgba(5, 255, 161, 0.7)',
        };
      case 'electric-cyan':
        return {
          primary: '#00f0ff',
          head: '#e6ffff',
          faded: '#00373d',
          circuit: 'rgba(0, 240, 255, 0.18)',
          glow: 'rgba(0, 240, 255, 0.7)',
        };
      case 'neon-green':
      default:
        return {
          primary: '#00ff66',
          head: '#f0fff4',
          faded: '#003314',
          circuit: 'rgba(0, 255, 102, 0.18)',
          glow: 'rgba(0, 255, 102, 0.7)',
        };
    }
  };

  // Matrix Rain Canvas Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initColumns();
    };

    window.addEventListener('resize', handleResize);

    // Characters pool: Matrix Katakana + Hex + Binary + Cyber §ETA ★
    const chars = 'ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ0123456789ABCDEF§ETA★∆ΩΨ01';
    const fontSize = 15;
    let columns = Math.floor(width / fontSize);
    let drops: number[] = [];
    let speeds: number[] = [];
    let charSwitchCounters: number[] = [];

    const initColumns = () => {
      columns = Math.floor(width / fontSize);
      drops = [];
      speeds = [];
      charSwitchCounters = [];
      for (let i = 0; i < columns; i++) {
        drops[i] = Math.random() * -100; // Staggered drop start
        speeds[i] = (Math.random() * 0.8 + 0.6) * settings.speed;
        charSwitchCounters[i] = 0;
      }
    };

    initColumns();

    const colors = getColorPalette();

    const render = () => {
      if (!settings.paused) {
        // Semi-transparent fade layer to create rain trail
        ctx.fillStyle = 'rgba(5, 11, 7, 0.15)';
        ctx.fillRect(0, 0, width, height);

        ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

        const shadowBlurAmount =
          settings.glow === 'ultra' ? 14 : settings.glow === 'vivid' ? 8 : 3;

        for (let i = 0; i < drops.length; i++) {
          // Density skip check
          if (settings.density < 1 && (i % 2 !== 0 && settings.density < 0.8)) {
            continue;
          }

          const text = chars[Math.floor(Math.random() * chars.length)];
          const x = i * fontSize;
          const y = drops[i] * fontSize;

          // Mouse proximity spark
          const dx = x - mousePos.current.x;
          const dy = y - mousePos.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const isNearMouse = dist < 120 && mousePos.current.active;

          ctx.shadowBlur = shadowBlurAmount;

          if (isNearMouse) {
            ctx.shadowColor = '#ffffff';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(text, x, y);
          } else {
            // Leading character is bright head
            ctx.shadowColor = colors.glow;
            ctx.fillStyle = colors.head;
            ctx.fillText(text, x, y);

            // Slightly trailing glyph
            ctx.shadowBlur = 0;
            ctx.fillStyle = colors.primary;
            ctx.fillText(chars[Math.floor(Math.random() * chars.length)], x, y - fontSize);
          }

          // Advance drops
          drops[i] += speeds[i] * settings.speed;

          // Reset drop when past bottom with randomness
          if (y > height && Math.random() > 0.975) {
            drops[i] = 0;
            speeds[i] = (Math.random() * 0.8 + 0.6) * settings.speed;
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [settings.speed, settings.density, settings.glow, settings.color, settings.paused]);

  // Circuit Board Overlay Canvas (matching the cyber triangle circuit style of image 1)
  useEffect(() => {
    const canvas = circuitCanvasRef.current;
    if (!canvas || !settings.showCircuits) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let animId: number;
    let step = 0;

    const colors = getColorPalette();

    const drawCircuits = () => {
      ctx.clearRect(0, 0, width, height);
      step += 0.015;

      ctx.save();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = colors.circuit;

      const centerX = width / 2;
      const centerY = height / 2;

      // Draw subtle pulsing cyber circuit triangle & bus traces (homage to SAI logo)
      const size = Math.min(width, height) * 0.45;
      const pulseOpacity = (Math.sin(step) * 0.15 + 0.25).toFixed(3);
      ctx.strokeStyle = colors.circuit.replace(/[\d\.]+\)$/, `${pulseOpacity})`);

      // Cyber Triangular Grid
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - size * 0.65);
      ctx.lineTo(centerX - size * 0.6, centerY + size * 0.45);
      ctx.lineTo(centerX + size * 0.6, centerY + size * 0.45);
      ctx.closePath();
      ctx.stroke();

      // Inner delta
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - size * 0.45);
      ctx.lineTo(centerX - size * 0.4, centerY + size * 0.3);
      ctx.lineTo(centerX + size * 0.4, centerY + size * 0.3);
      ctx.closePath();
      ctx.stroke();

      // Horizontal bus tracks
      const busLines = 6;
      for (let b = 0; b < busLines; b++) {
        const yOffset = (b - busLines / 2) * (size / 5);
        ctx.beginPath();
        ctx.moveTo(0, centerY + yOffset);
        ctx.lineTo(centerX - size * 0.45, centerY + yOffset);
        ctx.lineTo(centerX - size * 0.35, centerY + yOffset + 15);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(width, centerY + yOffset);
        ctx.lineTo(centerX + size * 0.45, centerY + yOffset);
        ctx.lineTo(centerX + size * 0.35, centerY + yOffset - 15);
        ctx.stroke();

        // Node junction dots
        ctx.fillStyle = colors.primary;
        ctx.beginPath();
        ctx.arc(centerX - size * 0.45, centerY + yOffset, 2.5, 0, Math.PI * 2);
        ctx.arc(centerX + size * 0.45, centerY + yOffset, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Traveling signal pulses along tracks
      const pulseX = (Math.sin(step * 2) * 0.5 + 0.5) * width;
      ctx.fillStyle = colors.primary;
      ctx.shadowColor = colors.glow;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(pulseX, centerY, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animId = requestAnimationFrame(drawCircuits);
    };

    drawCircuits();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [settings.showCircuits, settings.color]);

  // Track mouse for interactive glow
  const handleMouseMove = (e: React.MouseEvent) => {
    mousePos.current = { x: e.clientX, y: e.clientY, active: true };
  };

  const handleMouseLeave = () => {
    mousePos.current.active = false;
  };

  return (
    <>
      {/* Architectural Matrix Cyber Stream Base Layer (Screenshot 2) with Neon Green Color Grade */}
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        style={{
          backgroundColor: '#050b07',
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-45 mix-blend-screen transition-opacity duration-700 pointer-events-none"
          style={{
            backgroundImage: `url('/assets/aistudio/Screenshot_2026-11-03-23-24-06-94_40deb401b9ffe8e1df2f1cc5ba480b12_e4540e44_e4540e44_e4540e44.jpg')`,
            filter: 'hue-rotate(65deg) saturate(280%) brightness(0.9) contrast(1.2)',
          }}
        />
        {/* Neon Green Ambient Architectural Glow Overlay */}
        <div
          className="absolute inset-0 pointer-events-none mix-blend-color opacity-50"
          style={{
            backgroundColor: '#00ff66',
          }}
        />
      </div>

      {/* Background Matrix Canvas */}
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="fixed inset-0 pointer-events-auto z-0 opacity-75"
        style={{ mixBlendMode: 'screen' }}
      />

      {/* Cyber Circuit Grid Overlay */}
      {settings.showCircuits && (
        <canvas
          ref={circuitCanvasRef}
          className="fixed inset-0 pointer-events-none z-0 opacity-60"
        />
      )}

      {/* Vignette Overlay for Depth & Contrast */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(5, 11, 7, 0.3) 0%, rgba(5, 11, 7, 0.85) 85%, #050b07 100%)',
        }}
      />

      {/* Matrix Controls HUD */}
      {showHud && (
        <div className="fixed bottom-4 left-4 z-40">
          {!isHudOpen ? (
            <button
              onClick={() => setIsHudOpen(true)}
              className="flex items-center gap-2 px-3 py-2 bg-neutral-950/80 backdrop-blur-md border border-emerald-500/40 rounded-lg text-emerald-400 hover:text-emerald-300 hover:border-emerald-400 transition-all shadow-lg text-xs font-mono font-medium"
              title="Ajustar Fondo Matrix Verde Neón"
            >
              <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Matrix HUD</span>
            </button>
          ) : (
            <MatrixHudPanel
              settings={settings}
              onUpdateSettings={onUpdateSettings}
              onClose={() => setIsHudOpen(false)}
            />
          )}
        </div>
      )}
    </>
  );
};
