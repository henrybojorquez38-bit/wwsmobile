import React, { useState, useEffect, useRef } from 'react';
import { X, ExternalLink, Copy, Check, Phone, UserPlus, Upload } from 'lucide-react';
import { saveWexMediaBlob, useWexMediaUrl } from '../../utils/wexMediaStorage';

interface DirectChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  userPhone?: string;
  existingPhones?: string[];
  onAddContactAndOpenChat?: (
    phone: string,
    name?: string,
    initialMsg?: string,
    options?: { whatsappAvatar?: string; hasWesxappAccount?: boolean }
  ) => void;
}

interface SavedNumberEntry {
  phone: string;
  name?: string;
}

export const DirectChatModal: React.FC<DirectChatModalProps> = ({
  isOpen,
  onClose,
  userPhone,
  existingPhones = [],
  onAddContactAndOpenChat,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [contactName, setContactName] = useState('');
  const [whatsappAvatar, setWhatsappAvatar] = useState('');
  const [hasWesxappAccount, setHasWesxappAccount] = useState(false);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const waAvatarInputRef = useRef<HTMLInputElement>(null);
  const resolvedAvatarPreview = useWexMediaUrl(whatsappAvatar);
  const [savedNumbers, setSavedNumbers] = useState<SavedNumberEntry[]>(() => {
    try {
      const stored = localStorage.getItem('wwsmobile_saved_wa_numbers');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Collect only real numbers from the app and the user (NO invented numbers)
  const availableNumbers: { phone: string; label: string }[] = [];
  const seenDigits = new Set<string>();

  const registerNumber = (phone: string, label: string) => {
    const digits = phone.replace(/[^0-9]/g, '');
    if (digits.length >= 8 && !seenDigits.has(digits)) {
      seenDigits.add(digits);
      availableNumbers.push({ phone, label });
    }
  };

  if (userPhone) {
    registerNumber(userPhone, 'Tu número en wwsmobile');
  }

  for (const p of existingPhones) {
    if (p) registerNumber(p, 'Número de cuenta en la app');
  }

  for (const s of savedNumbers) {
    if (s.phone) registerNumber(s.phone, s.name || 'Número guardado por ti');
  }

  // Pre-fill initial number on open if empty and a real number exists
  useEffect(() => {
    if (isOpen) {
      if (!phoneNumber && availableNumbers.length > 0) {
        setPhoneNumber(availableNumbers[0].phone);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  const isValidPhone = cleanPhone.length >= 8;
  const hasMessage = message.trim().length > 0;
  // If phone is valid, use https://wa.me/{cleanPhone}?text=...
  // If no phone but has message, generate https://wa.me/?text=... (official WhatsApp share deep link as in SXcanerRouter)
  const generatedUrl = isValidPhone
    ? `https://wa.me/${cleanPhone}${hasMessage ? `?text=${encodeURIComponent(message.trim())}` : ''}`
    : hasMessage
    ? `https://wa.me/?text=${encodeURIComponent(message.trim())}`
    : '';

  const isDispatchable = isValidPhone || hasMessage;

  const handleApplyOfficialSxcanerPreset = () => {
    setMessage(
      'Hola! Te comparto el diseño de *wwsmobile sxcaner* creado en *Sistemobile DC* y *SXcaner*: una interfaz oscura estilo Matrix con asistencia *Gameta/GIA*, mensajería *MSN Correo Digital* y enlaces directos wa.me.\n\nPuedes explorar el proyecto y enviarme tu respuesta por aquí.\n\nPortal: https://wwsmobile.ai.studio'
    );
  };

  const saveNumberToHistory = (phone: string, name?: string) => {
    const digits = phone.replace(/[^0-9]/g, '');
    if (digits.length < 8) return;
    const updated = [
      { phone: phone.trim(), name: name?.trim() || undefined },
      ...savedNumbers.filter((n) => n.phone.replace(/[^0-9]/g, '') !== digits),
    ].slice(0, 20);
    setSavedNumbers(updated);
    try {
      localStorage.setItem('wwsmobile_saved_wa_numbers', JSON.stringify(updated));
    } catch {}
  };

  const handleCopy = () => {
    if (!generatedUrl) return;
    navigator.clipboard?.writeText(generatedUrl);
    setCopied(true);
    saveNumberToHistory(phoneNumber, contactName);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenWhatsApp = () => {
    if (!generatedUrl) return;
    saveNumberToHistory(phoneNumber, contactName);
    window.open(generatedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleAddAndChatHere = () => {
    if (!isValidPhone) return;
    saveNumberToHistory(phoneNumber, contactName);
    if (onAddContactAndOpenChat) {
      onAddContactAndOpenChat(phoneNumber, contactName, message, {
        whatsappAvatar: whatsappAvatar || undefined,
        hasWesxappAccount,
      });
    }
    setWhatsappAvatar('');
    setHasWesxappAccount(false);
    onClose();
  };

  const handlePickWaAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const savedUri = await saveWexMediaBlob(file, 'wa-avatar');
    setWhatsappAvatar(savedUri);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-emerald-500/40 rounded-2xl w-full max-w-lg p-5 sm:p-6 shadow-2xl text-neutral-200 flex flex-col max-h-[90vh] overflow-y-auto font-sans">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
            <UserPlus className="w-4 h-4" />
            <span>Agregar contacto y chatear directo</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] text-neutral-400 -mt-2">
          Agrega el número y el nombre de su cuenta de WhatsApp para interactuar directamente aquí sin tener que salir ni requerir WhatsApp instalado.
        </p>

        <div className="space-y-4 text-xs">
          {/* Numbers already in the app */}
          <div>
            <label className="block text-neutral-400 font-mono mb-1.5 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Números disponibles en la app:</span>
            </label>
            {availableNumbers.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {availableNumbers.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPhoneNumber(item.phone);
                      if (item.label && item.label !== 'Tu número en wwsmobile') {
                        setContactName(item.label);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                      phoneNumber === item.phone
                        ? 'bg-emerald-950 border-emerald-400 text-emerald-300 font-bold shadow-sm'
                        : 'bg-neutral-950 border-neutral-800 hover:border-emerald-500/50 text-neutral-300'
                    }`}
                  >
                    <span>{item.phone}</span>
                    <span className="text-[10px] text-neutral-500 font-sans">({item.label})</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-400">
                Aún no hay números guardados en la app. Agrega uno nuevo a continuación.
              </div>
            )}
          </div>

          {/* Input: Phone Number */}
          <div>
            <label className="block text-neutral-300 font-mono mb-1">
              Número de teléfono (con código de país, ej. +52..., +1..., +34...):
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-950 border border-neutral-700 text-white font-mono focus:border-emerald-500 focus:outline-none"
                placeholder="Ingresa número de teléfono"
              />
            </div>
            {!isValidPhone && phoneNumber.trim().length > 0 && (
              <p className="text-[11px] text-amber-400 mt-1">
                Ingresa al menos 8 dígitos para registrar el contacto.
              </p>
            )}
          </div>

          {/* Input: WhatsApp Account Name */}
          <div>
            <label className="block text-neutral-300 font-mono mb-1">
              Nombre de la cuenta de WhatsApp:
            </label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
              placeholder="Ej. Nombre de la cuenta o contacto de WhatsApp"
            />
          </div>

          {/* Foto de perfil de WhatsApp + registro Wesxapp */}
          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2.5">
            <input
              ref={waAvatarInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handlePickWaAvatar(e)}
              className="hidden"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {resolvedAvatarPreview ? (
                  <img
                    src={resolvedAvatarPreview}
                    alt="Foto WhatsApp"
                    className="w-9 h-9 rounded-full object-cover border border-emerald-500/45"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] font-mono text-neutral-400">
                    WA
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-white">Foto de perfil (WhatsApp)</div>
                  <div className="text-[10px] text-neutral-400 truncate">
                    Se verá igual en el círculo de contacto aunque no tenga cuenta Wesxapp
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => waAvatarInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-emerald-300 font-mono text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Upload className="w-3 h-3" />
                <span>Subir</span>
              </button>
            </div>

            <label className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-800/80 cursor-pointer">
              <span className="text-[11px] text-neutral-300">
                ¿El contacto ya tiene sesión / cuenta registrada en Wesxapp?
              </span>
              <input
                type="checkbox"
                checked={hasWesxappAccount}
                onChange={(e) => setHasWesxappAccount(e.target.checked)}
                className="accent-[#00ff66] w-4 h-4"
              />
            </label>
          </div>

          {/* Input: Initial Message */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
              <label className="text-neutral-400 font-mono">
                Mensaje de WhatsApp:
              </label>
              <button
                type="button"
                onClick={handleApplyOfficialSxcanerPreset}
                className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
              >
                ✨ Mensaje oficial wwsmobile sxcaner (Sistemobile DC)
              </button>
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none resize-none text-[11px]"
              placeholder="Escribe el mensaje inicial o usa el mensaje oficial..."
            />
          </div>

          {/* Generated wa.me preview */}
          {generatedUrl ? (
            <div className="p-3 rounded-xl bg-neutral-950 border border-emerald-500/40 text-[11px] font-mono break-all text-neutral-300">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-emerald-400 font-bold">Enlace wa.me verificado:</span>
                <span className="text-[10px] text-neutral-500">
                  {isValidPhone ? 'Chat a número específico' : 'Compartir con selector de chats'}
                </span>
              </div>
              <span className="text-white select-all">{generatedUrl}</span>
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-800 text-[11px] font-mono text-neutral-500">
              Escribe un número o un mensaje para generar el enlace wa.me oficial.
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
            {onAddContactAndOpenChat && (
              <button
                type="button"
                disabled={!isValidPhone}
                onClick={handleAddAndChatHere}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#00ff66] hover:bg-[#55ff99] disabled:opacity-40 text-black font-bold flex items-center justify-center gap-1.5 transition-colors shadow-[0_0_14px_rgba(0,255,102,0.4)] cursor-pointer"
                title={isValidPhone ? 'Chatear directo aquí en Wesxapp / LDtel' : 'Ingresa al menos 8 dígitos'}
              >
                <UserPlus className="w-3.5 h-3.5 text-black" />
                <span>Chatear directo en app</span>
              </button>
            )}

            <button
              type="button"
              disabled={!isDispatchable}
              onClick={handleCopy}
              className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-white font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar wa.me'}</span>
            </button>

            <button
              type="button"
              disabled={!isDispatchable}
              onClick={handleOpenWhatsApp}
              className="py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-neutral-300 font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
              <span>WhatsApp externo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
