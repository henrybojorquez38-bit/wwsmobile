import React, { useEffect, useRef } from 'react';
import { InstavipBgTheme } from './types';

interface BackgroundLayerProps {
  theme: InstavipBgTheme;
  embedded?: boolean;
}

export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({ theme, embedded = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    if (theme === 'original-green' || theme === 'matrix-rainbow') {
      const chars = '01INSTAVIPWXLDTELアイウエオカキクケコ';
      const fontSize = 15;
      const cols = Math.max(12, Math.floor(width / fontSize));
      const drops = Array.from({ length: cols }, () => Math.random() * -40);

      const draw = () => {
        ctx.fillStyle = theme === 'original-green' ? 'rgba(2, 12, 8, 0.14)' : 'rgba(12, 4, 22, 0.14)';
        ctx.fillRect(0, 0, width, height);
        ctx.font = `${fontSize}px monospace`;

        for (let i = 0; i < drops.length; i++) {
          const text = chars[Math.floor(Math.random() * chars.length)];
          if (theme === 'original-green') {
            ctx.fillStyle = i % 5 === 0 ? '#86efac' : '#00ff66';
          } else {
            const ratio = i / Math.max(1, drops.length);
            ctx.fillStyle =
              ratio < 0.35 ? '#f472b6' : ratio < 0.7 ? '#a78bfa' : '#fb923c';
          }
          ctx.fillText(text, i * fontSize, drops[i] * fontSize);
          if (drops[i] * fontSize > height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i] += 0.55;
        }
        rafId = requestAnimationFrame(draw);
      };
      draw();
    } else if (theme === 'neon-hearts') {
      const hearts = Array.from({ length: 24 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 10 + Math.random() * 18,
        speed: 0.4 + Math.random() * 0.9,
        alpha: 0.18 + Math.random() * 0.45,
        color: ['#fb7185', '#e879f9', '#f472b6', '#c084fc'][Math.floor(Math.random() * 4)],
        sway: Math.random() * Math.PI * 2,
      }));

      const drawHeart = (x: number, y: number, s: number) => {
        ctx.beginPath();
        ctx.moveTo(x, y + s * 0.3);
        ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
        ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.85, x, y + s);
        ctx.bezierCurveTo(x, y + s * 0.85, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
        ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
        ctx.fill();
      };

      const draw = () => {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#1f0318');
        bg.addColorStop(0.5, '#13021a');
        bg.addColorStop(1, '#260417');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        for (const h of hearts) {
          h.y -= h.speed;
          h.sway += 0.02;
          const x = h.x + Math.sin(h.sway) * 14;
          if (h.y < -h.size * 2) {
            h.y = height + h.size;
            h.x = Math.random() * width;
          }
          ctx.save();
          ctx.globalAlpha = h.alpha;
          ctx.shadowColor = h.color;
          ctx.shadowBlur = 14;
          ctx.fillStyle = h.color;
          drawHeart(x, h.y, h.size);
          ctx.restore();
        }
        rafId = requestAnimationFrame(draw);
      };
      draw();
    } else if (theme === 'sunset-waves') {
      let t = 0;
      const draw = () => {
        t += 0.014;
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#1b0729');
        bg.addColorStop(0.5, '#2b0b2f');
        bg.addColorStop(1, '#120519');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const waves = [
          { y: 0.62, amp: 32, freq: 0.005, speed: 1, color: 'rgba(249,115,22,0.28)' },
          { y: 0.72, amp: 28, freq: 0.007, speed: -1.2, color: 'rgba(236,72,153,0.28)' },
          { y: 0.82, amp: 24, freq: 0.006, speed: 0.85, color: 'rgba(139,92,246,0.32)' },
          { y: 0.9, amp: 18, freq: 0.009, speed: -0.95, color: 'rgba(56,189,248,0.24)' },
        ];

        for (const w of waves) {
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 24) {
            const y =
              height * w.y + Math.sin(x * w.freq + t * w.speed) * w.amp;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = w.color;
          ctx.fill();
        }
        rafId = requestAnimationFrame(draw);
      };
      draw();
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${embedded ? 'absolute' : 'fixed'} inset-0 w-full h-full pointer-events-none z-0`}
    />
  );
};
