import React from 'react';
import { Palette, Check, X } from 'lucide-react';
import { INSTAVIP_BG_OPTIONS, InstavipBgTheme } from './types';

interface BackgroundMenuProps {
  isOpen: boolean;
  activeTheme: InstavipBgTheme;
  onSelectTheme: (theme: InstavipBgTheme) => void;
  onClose: () => void;
}

export const BackgroundMenu: React.FC<BackgroundMenuProps> = ({
  isOpen,
  activeTheme,
  onSelectTheme,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-fuchsia-400/45 bg-neutral-950/95 shadow-[0_0_40px_rgba(236,72,153,0.28)] overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-fuchsia-400" />
            <h3 className="text-sm font-extrabold font-mono text-white">Fondos de Instavip</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          {INSTAVIP_BG_OPTIONS.map((opt) => {
            const active = activeTheme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onSelectTheme(opt.id);
                  onClose();
                }}
                className={`w-full p-3 rounded-2xl border flex items-center gap-3 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-fuchsia-400 bg-fuchsia-500/15 shadow-[0_0_16px_rgba(236,72,153,0.25)]'
                    : 'border-white/10 bg-black/45 hover:border-white/30'
                }`}
              >
                <span
                  className="w-12 h-12 rounded-xl border border-white/25 shrink-0 block"
                  style={{ background: opt.preview }}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white">{opt.label}</div>
                  <div className="text-[11px] text-neutral-400 truncate">{opt.description}</div>
                </div>
                {active && (
                  <span className="w-6 h-6 rounded-full bg-fuchsia-500 text-black flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
