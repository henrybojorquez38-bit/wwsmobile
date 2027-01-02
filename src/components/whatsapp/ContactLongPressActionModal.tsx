import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Trash2,
  StickyNote,
  Users,
  MessageCircle,
  Share2,
  Send,
  Music2,
  Check,
  AlertTriangle,
  Copy,
  ExternalLink,
  Hand,
} from 'lucide-react';
import { ChatContact } from '../../types';
import { WexContactAvatar } from './WexContactCircleModal';

const NOTES_STORAGE_KEY = 'wesxapp_notes';

export interface SavedWesxappNote {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

function loadNotes(): SavedWesxappNote[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedWesxappNote[]) : [];
  } catch {
    return [];
  }
}

function saveNotes(notes: SavedWesxappNote[]): void {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage quota errors
  }
}

function buildContactShareText(contact: ChatContact): string {
  const lines = [`Contacto de Wesxapp: ${contact.name}`];
  if (contact.phone) lines.push(`Teléfono: ${contact.phone}`);
  if (contact.about) lines.push(`Info: ${contact.about}`);
  return lines.join('\n');
}

export const LongPressHoldButton: React.FC<{
  onLongPress: () => void;
  label?: string;
  className?: string;
  compact?: boolean;
}> = ({ onLongPress, label = 'Mantén presionado', className = '', compact = false }) => {
  const [holding, setHolding] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const timerRef = useRef<number | null>(null);
  const firedRef = useRef(false);

  const clearHold = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  useEffect(() => {
    return () => clearHold();
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button === 2) return;
    e.stopPropagation();
    firedRef.current = false;
    setHintVisible(false);
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      firedRef.current = true;
      setHolding(false);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(35);
        } catch {}
      }
      onLongPress();
    }, 500);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const didFire = firedRef.current;
    clearHold();
    if (!didFire && e.type === 'pointerup') {
      setHintVisible(true);
      window.setTimeout(() => setHintVisible(false), 1800);
    }
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    clearHold();
    onLongPress();
  };

  return (
    <div className="relative inline-flex items-center shrink-0">
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerLeave={clearHold}
        onPointerCancel={clearHold}
        onContextMenu={handleContextMenu}
        onClick={(e) => e.stopPropagation()}
        title="Mantén presionado para Eliminar o Enviar a..."
        aria-label={`Mantén presionado para opciones de ${label}`}
        className={`relative overflow-hidden select-none touch-none transition-all cursor-pointer flex items-center justify-center gap-1 border ${
          compact ? 'px-2 py-1.5 rounded-xl text-[10px]' : 'px-2.5 py-2 rounded-xl text-[11px]'
        } font-mono font-bold ${
          holding
            ? 'scale-95 bg-[#00ff66] text-black border-emerald-200 shadow-[0_0_16px_rgba(0,255,102,0.75)]'
            : 'bg-neutral-900/85 hover:bg-neutral-800 text-emerald-300 border-emerald-500/40 hover:border-[#00ff66]'
        } ${className}`}
      >
        <Hand className={`w-3.5 h-3.5 shrink-0 ${holding ? 'animate-pulse text-black' : ''}`} />
        {!compact && <span className="hidden sm:inline whitespace-nowrap">Opciones</span>}
      </button>

      {hintVisible && (
        <div className="absolute right-0 bottom-full mb-1.5 px-2.5 py-1 rounded-lg bg-black/95 border border-[#00ff66]/55 text-[10px] font-mono text-[#00ff66] whitespace-nowrap shadow-xl z-40 pointer-events-none">
          Mantén presionado
        </div>
      )}
    </div>
  );
};

interface ContactLongPressActionModalProps {
  contact: ChatContact | null;
  allContacts: ChatContact[];
  onClose: () => void;
  onDeleteContact: (contact: ChatContact) => void;
  onSendToWesxappContact: (target: ChatContact, text: string) => void;
  onOpenContactChat?: (contactId: string) => void;
}

export const ContactLongPressActionModal: React.FC<ContactLongPressActionModalProps> = ({
  contact,
  allContacts,
  onClose,
  onDeleteContact,
  onSendToWesxappContact,
  onOpenContactChat,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showWesxappPicker, setShowWesxappPicker] = useState(false);
  const [showNotesList, setShowNotesList] = useState(false);
  const [notes, setNotes] = useState<SavedWesxappNote[]>(loadNotes);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sentTargetContact, setSentTargetContact] = useState<ChatContact | null>(null);

  useEffect(() => {
    setConfirmDelete(false);
    setShowWesxappPicker(false);
    setShowNotesList(false);
    setFeedback(null);
    setSentTargetContact(null);
    setNotes(loadNotes());
  }, [contact?.id]);

  if (!contact) return null;

  const shareText = buildContactShareText(contact);
  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    currentUrl || 'https://wa.me/'
  )}&quote=${encodeURIComponent(shareText)}`;
  const otherContacts = allContacts.filter((c) => c.id !== contact.id);

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
  };

  const copyShareText = async (): Promise<boolean> => {
    try {
      await navigator.clipboard?.writeText(shareText);
      return true;
    } catch {
      return false;
    }
  };

  const handleSaveToNotes = async () => {
    const newNote: SavedWesxappNote = {
      id: `note-${Date.now()}`,
      title: contact.name,
      content: shareText,
      createdAt: new Date().toLocaleString([], {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    const nextNotes = [newNote, ...notes];
    setNotes(nextNotes);
    saveNotes(nextNotes);
    const copied = await copyShareText();
    showTempFeedback(
      copied
        ? 'Guardado en Notas y copiado al portapapeles.'
        : 'Guardado en Notas localmente en este dispositivo.'
    );
  };

  const handleDeleteNote = (id: string) => {
    const nextNotes = notes.filter((n) => n.id !== id);
    setNotes(nextNotes);
    saveNotes(nextNotes);
  };

  const handleExternalCopyShare = async (platform: 'TikTok' | 'Messenger' | 'WhatsApp' | 'Facebook') => {
    const copied = await copyShareText();
    if (
      (platform === 'TikTok' || platform === 'Messenger') &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function'
    ) {
      try {
        await navigator.share({
          title: `Contacto: ${contact.name}`,
          text: shareText,
        });
        showTempFeedback(`Hoja de compartir abierta para ${platform}.`);
        return;
      } catch {
        // user canceled share or unavailable, fall through to copy message
      }
    }
    showTempFeedback(
      copied
        ? `Datos copiados para enviar a ${platform}.`
        : `Listo para enviar a ${platform}.`
    );
  };

  const handleSendToOther = (target: ChatContact) => {
    onSendToWesxappContact(target, shareText);
    setSentTargetContact(target);
    setShowWesxappPicker(false);
    showTempFeedback(`Contacto enviado al chat de ${target.name}.`);
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Opciones de ${contact.name}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-[#00ff66]/45 bg-neutral-950/95 shadow-[0_0_40px_rgba(0,255,102,0.2)] text-white"
      >
        {/* Header */}
        <div className="p-4 border-b border-emerald-500/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <WexContactAvatar contact={contact} className="w-11 h-11 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-extrabold font-mono text-white truncate">
                {contact.name}
              </div>
              <div className="text-[11px] font-mono text-emerald-300/80 truncate">
                {contact.phone || contact.about || 'Contacto guardado'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar cuadro"
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Feedback Banner */}
          {feedback && (
            <div className="p-3 rounded-2xl bg-emerald-950/75 border border-[#00ff66]/45 text-xs font-mono text-emerald-200 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#00ff66] shrink-0" />
                <span>{feedback}</span>
              </span>
              {sentTargetContact && onOpenContactChat && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenContactChat(sentTargetContact.id);
                    onClose();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#00ff66] text-black font-bold text-[10px] cursor-pointer"
                >
                  Ir al chat
                </button>
              )}
            </div>
          )}

          {/* ELIMINAR */}
          <div className="rounded-2xl border border-rose-500/35 bg-rose-950/20 p-3 space-y-2.5">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full py-2.5 px-3.5 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/50 text-rose-200 hover:text-white text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Eliminar contacto</span>
              </button>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-rose-200 font-mono">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>¿Eliminar a {contact.name} de tu lista?</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-mono cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteContact(contact);
                      onClose();
                    }}
                    className="py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ENVIAR A */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
              Enviar a
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              {/* Notas */}
              <button
                type="button"
                onClick={handleSaveToNotes}
                className="p-3 rounded-2xl bg-neutral-900/90 hover:bg-amber-950/50 border border-amber-500/35 hover:border-amber-400 text-amber-200 flex items-center gap-2.5 cursor-pointer transition-all text-left"
              >
                <StickyNote className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="truncate font-bold">Notas</span>
              </button>

              {/* Otro contacto de Wesxapp */}
              <button
                type="button"
                onClick={() => setShowWesxappPicker((prev) => !prev)}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 cursor-pointer transition-all text-left ${
                  showWesxappPicker
                    ? 'bg-[#00ff66] text-black border-emerald-200 font-bold'
                    : 'bg-neutral-900/90 hover:bg-emerald-950/60 border-[#00ff66]/35 hover:border-[#00ff66] text-emerald-200 font-bold'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span className="truncate">Otro contacto</span>
              </button>

              {/* WhatsApp */}
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void handleExternalCopyShare('WhatsApp')}
                className="p-3 rounded-2xl bg-neutral-900/90 hover:bg-emerald-950/60 border border-emerald-500/35 hover:border-emerald-400 text-emerald-300 flex items-center justify-between gap-2 transition-all font-bold"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">WhatsApp</span>
                </span>
                <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
              </a>

              {/* TikTok */}
              <a
                href="https://www.tiktok.com/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void handleExternalCopyShare('TikTok')}
                className="p-3 rounded-2xl bg-neutral-900/90 hover:bg-pink-950/50 border border-pink-500/35 hover:border-pink-400 text-pink-200 flex items-center justify-between gap-2 transition-all font-bold"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Music2 className="w-4 h-4 text-pink-400 shrink-0" />
                  <span className="truncate">TikTok</span>
                </span>
                <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
              </a>

              {/* Facebook */}
              <a
                href={facebookShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void handleExternalCopyShare('Facebook')}
                className="p-3 rounded-2xl bg-neutral-900/90 hover:bg-blue-950/50 border border-blue-500/35 hover:border-blue-400 text-blue-200 flex items-center justify-between gap-2 transition-all font-bold"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Share2 className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="truncate">Facebook</span>
                </span>
                <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
              </a>

              {/* Messenger */}
              <a
                href="https://www.messenger.com/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void handleExternalCopyShare('Messenger')}
                className="p-3 rounded-2xl bg-neutral-900/90 hover:bg-sky-950/50 border border-sky-500/35 hover:border-sky-400 text-sky-200 flex items-center justify-between gap-2 transition-all font-bold"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Send className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="truncate">Messenger</span>
                </span>
                <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
              </a>
            </div>
          </div>

          {/* Inline picker: Otro contacto de Wesxapp */}
          {showWesxappPicker && (
            <div className="rounded-2xl border border-[#00ff66]/35 bg-black/65 p-3 space-y-2">
              <div className="text-[11px] font-mono text-emerald-300 font-bold">
                Elige a qué contacto de Wesxapp enviar:
              </div>
              {otherContacts.length === 0 ? (
                <div className="text-[11px] font-mono text-neutral-400 py-2">
                  No hay otros contactos guardados todavía.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {otherContacts.map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => handleSendToOther(target)}
                      className="w-full p-2 rounded-xl bg-neutral-900 hover:bg-emerald-950/70 border border-neutral-800 hover:border-[#00ff66]/50 flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      <WexContactAvatar contact={target} className="w-8 h-8 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{target.name}</div>
                        <div className="text-[10px] font-mono text-neutral-400 truncate">
                          {target.phone || target.about || 'Wesxapp'}
                        </div>
                      </div>
                      <Send className="w-3.5 h-3.5 text-[#00ff66] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Toggle saved Notes */}
          <div className="pt-1 border-t border-neutral-800 flex items-center justify-between gap-2 text-xs font-mono">
            <button
              type="button"
              onClick={() => setShowNotesList((prev) => !prev)}
              className="text-amber-300 hover:text-amber-200 cursor-pointer flex items-center gap-1.5"
            >
              <StickyNote className="w-3.5 h-3.5" />
              <span>{showNotesList ? 'Ocultar notas' : `Ver notas guardadas (${notes.length})`}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void copyShareText().then((ok) => {
                  if (ok) showTempFeedback('Datos del contacto copiados.');
                });
              }}
              className="text-neutral-400 hover:text-white cursor-pointer flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copiar</span>
            </button>
          </div>

          {showNotesList && (
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {notes.length === 0 ? (
                <div className="text-[11px] font-mono text-neutral-500 text-center py-3">
                  Aún no has guardado notas.
                </div>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-2.5 rounded-xl bg-black/60 border border-amber-500/25 text-[11px] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-amber-200 truncate">{n.title}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-mono text-neutral-500">{n.createdAt}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(n.id)}
                          aria-label="Eliminar nota"
                          className="text-neutral-500 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-neutral-300 whitespace-pre-wrap">{n.content}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
