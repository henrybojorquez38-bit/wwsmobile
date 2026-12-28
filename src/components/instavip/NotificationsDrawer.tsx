import React from 'react';
import { Bell, CheckCheck, Trash2, X } from 'lucide-react';
import { InstavipNotification } from './types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  notifications: InstavipNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm flex justify-end" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm h-full bg-neutral-950/97 border-l border-white/15 flex flex-col shadow-2xl"
      >
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-pink-400" />
            <h3 className="text-sm font-extrabold font-mono text-white">Notificaciones</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {notifications.length > 0 && (
          <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between text-[11px] font-mono">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-emerald-300 hover:text-emerald-200 flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Marcar leídas</span>
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="text-rose-300 hover:text-rose-200 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {notifications.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 py-12">
              <Bell className="w-8 h-8 text-neutral-600" />
              <div className="text-xs font-bold text-neutral-300">
                Aún no tienes notificaciones
              </div>
              <p className="text-[11px] text-neutral-500 max-w-[230px]">
                Aquí aparecerán los avisos reales de las publicaciones, historias, likes, comentarios y mensajes que tú hagas.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-2xl border text-xs space-y-1 ${
                  n.read
                    ? 'bg-black/40 border-white/10 text-neutral-300'
                    : 'bg-pink-500/10 border-pink-400/40 text-white'
                }`}
              >
                <p className="leading-snug">{n.text}</p>
                <span className="text-[10px] font-mono text-neutral-400 block">{n.timestamp}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
