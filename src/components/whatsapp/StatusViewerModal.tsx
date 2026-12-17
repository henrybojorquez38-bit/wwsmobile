import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { WhatsAppStatus } from '../../types';

interface StatusViewerModalProps {
  statuses: WhatsAppStatus[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
}

export const StatusViewerModal: React.FC<StatusViewerModalProps> = ({
  statuses,
  initialIndex,
  isOpen,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setProgress(0);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentIndex < statuses.length - 1) {
            setCurrentIndex((c) => c + 1);
            return 0;
          } else {
            setTimeout(() => onClose(), 0);
            return 100;
          }
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentIndex, isOpen, statuses.length, onClose]);

  if (!isOpen || statuses.length === 0) return null;

  const current = statuses[currentIndex];

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-sm h-[600px] bg-neutral-900 rounded-2xl overflow-hidden flex flex-col justify-between p-4 shadow-2xl border border-neutral-800">
        {/* Progress Bar */}
        <div className="flex gap-1.5 z-20">
          {statuses.map((_, idx) => (
            <div key={idx} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-100"
                style={{
                  width:
                    idx < currentIndex
                      ? '100%'
                      : idx === currentIndex
                      ? `${progress}%`
                      : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Top Header */}
        <div className="flex items-center justify-between text-white z-20 mt-2">
          <div className="flex items-center gap-2.5">
            <img
              src={current.avatar}
              alt={current.author}
              className="w-9 h-9 rounded-full object-cover border border-emerald-400"
            />
            <div>
              <div className="text-sm font-semibold">{current.author}</div>
              <div className="text-[11px] text-neutral-400">{current.timestamp}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-neutral-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Story Body */}
        <div className="my-auto flex flex-col items-center justify-center text-center p-4">
          {current.type === 'image' ? (
            <img
              src={current.content}
              alt="Estado"
              className="max-h-72 object-contain filter drop-shadow-[0_0_15px_#00ff66]"
            />
          ) : (
            <div className="text-lg font-medium text-white px-4 leading-relaxed font-sans">
              "{current.content}"
            </div>
          )}

          {current.caption && (
            <div className="mt-4 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-sm text-xs text-emerald-300 font-mono">
              {current.caption}
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between z-20">
          <button
            disabled={currentIndex === 0}
            onClick={() => {
              setCurrentIndex((c) => Math.max(0, c - 1));
              setProgress(0);
            }}
            className="p-2 rounded-full bg-black/40 text-white disabled:opacity-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            disabled={currentIndex === statuses.length - 1}
            onClick={() => {
              setCurrentIndex((c) => Math.min(statuses.length - 1, c + 1));
              setProgress(0);
            }}
            className="p-2 rounded-full bg-black/40 text-white disabled:opacity-30"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
