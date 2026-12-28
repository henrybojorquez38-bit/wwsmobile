import React, { useState, useEffect, useRef } from 'react';
import { PhoneOff, Mic, MicOff, Video, VideoOff, Lock } from 'lucide-react';
import { ChatContact } from '../../types';
import { WexContactAvatar } from './WexContactCircleModal';

export interface CallEndedInfo {
  contact: ChatContact;
  durationSeconds: number;
  isVideo: boolean;
  startedAt: string;
  endedAt: string;
}

interface CallModalProps {
  contact: ChatContact | null;
  isVideo: boolean;
  isOpen: boolean;
  onClose: () => void;
  onCallEnded?: (info: CallEndedInfo) => void;
}

export const CallModal: React.FC<CallModalProps> = ({
  contact,
  isVideo,
  isOpen,
  onClose,
  onCallEnded,
}) => {
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoActive, setIsVideoActive] = useState(isVideo);
  const startedAtRef = useRef<string>('');

  useEffect(() => {
    if (!isOpen) {
      setCallDuration(0);
      setIsMuted(false);
      return;
    }
    setIsVideoActive(isVideo);
    startedAtRef.current = new Date().toISOString();

    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, isVideo]);

  if (!isOpen || !contact) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const handleHangup = () => {
    if (onCallEnded) {
      onCallEnded({
        contact,
        durationSeconds: callDuration,
        isVideo: isVideoActive,
        startedAt: startedAtRef.current || new Date().toISOString(),
        endedAt: new Date().toISOString(),
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-sm h-[520px] bg-neutral-900 rounded-3xl overflow-hidden flex flex-col justify-between p-6 shadow-2xl border border-emerald-500/40 text-center">
        {/* Top: Encryption notice */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-emerald-400/80">
          <Lock className="w-3.5 h-3.5" />
          <span>Llamada Wesxapp · Registro local activo</span>
        </div>

        {/* Center: Contact info and avatar */}
        <div className="flex flex-col items-center">
          <div className="relative w-28 h-28 rounded-full overflow-hidden p-1 bg-gradient-to-tr from-emerald-500 via-teal-400 to-purple-600 mb-4 shadow-xl">
            <WexContactAvatar
              contact={contact}
              className="w-full h-full"
              textClassName="text-2xl"
            />
          </div>

          <h3 className="text-xl font-bold text-white mb-1">{contact.name}</h3>
          {contact.phone && (
            <div className="text-xs font-mono text-neutral-400 mb-1">{contact.phone}</div>
          )}
          <div className="text-xs font-mono text-emerald-400 tracking-wider">
            {callDuration > 0 ? formatTime(callDuration) : 'En curso · 00:00'}
          </div>
        </div>

        {/* Bottom controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isMuted ? 'bg-neutral-700 text-rose-400' : 'bg-neutral-800 text-white hover:bg-neutral-700'
            }`}
            title={isMuted ? 'Activar micrófono' : 'Silenciar'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={handleHangup}
            className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-900/50 transition-all cursor-pointer"
            title="Finalizar y guardar en historial de Wesxapp"
          >
            <PhoneOff className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => setIsVideoActive(!isVideoActive)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              !isVideoActive ? 'bg-neutral-700 text-neutral-400' : 'bg-neutral-800 text-white hover:bg-neutral-700'
            }`}
            title={isVideoActive ? 'Desactivar video' : 'Activar video'}
          >
            {isVideoActive ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
