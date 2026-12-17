import React, { useState, useEffect } from 'react';
import { PhoneOff, Mic, MicOff, Video, VideoOff, Lock, Volume2 } from 'lucide-react';
import { ChatContact } from '../../types';

interface CallModalProps {
  contact: ChatContact | null;
  isVideo: boolean;
  isOpen: boolean;
  onClose: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({ contact, isVideo, isOpen, onClose }) => {
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoActive, setIsVideoActive] = useState(isVideo);

  useEffect(() => {
    if (!isOpen) {
      setCallDuration(0);
      return;
    }
    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen || !contact) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-sm h-[520px] bg-neutral-900 rounded-3xl overflow-hidden flex flex-col justify-between p-6 shadow-2xl border border-emerald-500/40 text-center">
        {/* Top: Encryption notice */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-emerald-400/80">
          <Lock className="w-3.5 h-3.5" />
          <span>Cifrado de extremo a extremo</span>
        </div>

        {/* Center: Contact info and avatar */}
        <div className="flex flex-col items-center">
          <div className="relative w-28 h-28 rounded-full overflow-hidden p-1 bg-gradient-to-tr from-emerald-500 via-teal-400 to-purple-600 mb-4 shadow-xl">
            <img
              src={contact.avatar}
              alt={contact.name}
              className="w-full h-full rounded-full object-cover bg-neutral-950"
            />
          </div>

          <h3 className="text-xl font-bold text-white mb-1">{contact.name}</h3>
          <div className="text-xs font-mono text-emerald-400 tracking-wider">
            {callDuration > 0 ? formatTime(callDuration) : 'Conectando...'}
          </div>
        </div>

        {/* Bottom controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
              isMuted ? 'bg-neutral-700 text-rose-400' : 'bg-neutral-800 text-white hover:bg-neutral-700'
            }`}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={onClose}
            className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-900/50 transition-all cursor-pointer"
            title="Finalizar llamada"
          >
            <PhoneOff className="w-6 h-6" />
          </button>

          <button
            onClick={() => setIsVideoActive(!isVideoActive)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
              !isVideoActive ? 'bg-neutral-700 text-neutral-400' : 'bg-neutral-800 text-white hover:bg-neutral-700'
            }`}
          >
            {isVideoActive ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
