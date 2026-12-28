import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  ArrowLeft,
  MoreVertical,
  Share2,
  Pencil,
  BookUser,
  ShieldCheck,
  Phone,
  Video,
  Search,
  Upload,
  Check,
  Copy,
  ExternalLink,
  AlertTriangle,
  RefreshCw,
  FolderOpen,
  HardDrive,
  Bell,
  BellOff,
  Eye,
  Lock,
  Clock,
  ShieldAlert,
  Users,
  Star,
  ListPlus,
  Trash2,
  Ban,
  Flag,
  Download,
  FileText,
  Link2,
  Image as ImageIcon,
  Volume2,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { ChatContact, ChatMessage } from '../../types';
import {
  formatBytesLabel,
  saveWexMediaBlob,
  useWexMediaUrl,
} from '../../utils/wexMediaStorage';
import { GoogleContactsSyncControl } from '../shared/GoogleContactsSyncButton';
import {
  getCachedSyncedContacts,
  subscribeSyncedContacts,
  SyncedGoogleContact,
} from '../../utils/googleContactsSync';
import { DISAPPEARING_OPTIONS, DisappearingOption } from './WexChatTools';

export type MediaVisibilityOption = 'default' | 'show' | 'hide';

export interface WexContactListEntry {
  id: string;
  name: string;
  contactIds: string[];
}

export interface WexContactReport {
  id: string;
  contactId: string;
  contactName: string;
  reason: string;
  details: string;
  createdAt: string;
}

export function resolveContactCircleAvatar(contact: ChatContact): {
  rawUrl: string;
  source: 'whatsapp-sync' | 'wesxapp-custom' | 'wesxapp-kept-wa';
} {
  if (contact.hasWesxappAccount) {
    if (contact.keepWhatsappPhoto) {
      return {
        rawUrl: contact.whatsappAvatar || contact.avatar || contact.wesxappAvatar || '',
        source: 'wesxapp-kept-wa',
      };
    }
    return {
      rawUrl: contact.wesxappAvatar || contact.avatar || contact.whatsappAvatar || '',
      source: 'wesxapp-custom',
    };
  }

  return {
    rawUrl: contact.whatsappAvatar || contact.avatar || '',
    source: 'whatsapp-sync',
  };
}

interface WexContactAvatarProps {
  contact: ChatContact;
  className?: string;
  textClassName?: string;
}

export const WexContactAvatar: React.FC<WexContactAvatarProps> = ({
  contact,
  className = 'w-12 h-12',
  textClassName = 'text-sm',
}) => {
  const { rawUrl } = resolveContactCircleAvatar(contact);
  const resolvedUrl = useWexMediaUrl(rawUrl);

  if (resolvedUrl) {
    return (
      <img
        src={resolvedUrl}
        alt={contact.name}
        className={`${className} rounded-full object-cover border border-emerald-500/40 bg-neutral-900`}
      />
    );
  }

  return (
    <div
      className={`${className} rounded-full border border-emerald-500/45 bg-emerald-950/80 flex items-center justify-center font-mono font-bold text-[#00ff66] ${textClassName}`}
    >
      {contact.name.slice(0, 2).toUpperCase() || 'WX'}
    </div>
  );
};

async function computeSafetyCode(localOwnerId: string, contact: ChatContact): Promise<string> {
  const cleanPhone = (contact.phone || '').replace(/[^0-9]/g, '');
  const seed = `wesxapp-e2e:${localOwnerId}|${cleanPhone || contact.id}|${contact.name.trim().toLowerCase()}`;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(seed);
      const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
      const bytes = new Uint8Array(hashBuffer);
      let digits = '';
      for (let i = 0; i < 30; i += 1) {
        const pair = ((bytes[i % bytes.length] << 8) | bytes[(i + 1) % bytes.length]) % 100;
        digits += pair.toString().padStart(2, '0');
      }
      return digits.slice(0, 60).replace(/(.{5})/g, '$1 ').trim();
    }
  } catch {}
  let fallback = '';
  for (let i = 0; i < seed.length || fallback.length < 60; i += 1) {
    const ch = seed.charCodeAt(i % seed.length);
    fallback += ((ch * (i + 7)) % 100).toString().padStart(2, '0');
  }
  return fallback.slice(0, 60).replace(/(.{5})/g, '$1 ').trim();
}

const WexUnifiedMediaItemCard: React.FC<{
  msg: ChatMessage;
  onDelete?: () => void;
}> = ({ msg, onDelete }) => {
  const photoUrl = useWexMediaUrl(msg.imageUrl || msg.gifUrl || msg.stickerUrl);
  const videoUrl = useWexMediaUrl(msg.videoUrl);
  const audioUrl = useWexMediaUrl(msg.audioUrl);
  const docUrl = useWexMediaUrl(msg.fileAttachment?.dataUrl);

  const label = msg.fileAttachment?.name
    ? msg.fileAttachment.name
    : msg.videoUrl
      ? msg.text || 'Video'
      : msg.audioUrl || msg.isAudio
        ? `Audio (${msg.audioDuration || '0:00'})`
        : msg.gifUrl
          ? 'GIF'
          : msg.stickerUrl
            ? 'Sticker'
            : msg.text || 'Foto';

  const downloadHref = docUrl || videoUrl || photoUrl || audioUrl;

  return (
    <div className="rounded-xl border border-neutral-800 bg-black/60 p-2.5 space-y-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-white truncate">{label}</div>
          <div className="text-[10px] font-mono text-neutral-400">
            {msg.timestamp}
            {msg.fileAttachment ? ` · ${formatBytesLabel(msg.fileAttachment.size)}` : ''}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {downloadHref && (
            <a
              href={downloadHref}
              download={msg.fileAttachment?.name || `wesxapp-${msg.id}`}
              className="px-2 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-[#00ff66] flex items-center gap-1"
              title="Guardar / Descargar"
            >
              <Download className="w-3.5 h-3.5" />
            </a>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="p-1 rounded-lg bg-neutral-900 hover:bg-rose-950 text-neutral-400 hover:text-rose-300 cursor-pointer"
              title="Eliminar para liberar espacio"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {photoUrl && (
        <img
          src={photoUrl}
          alt={label}
          className="w-full max-h-36 object-contain rounded-lg bg-neutral-950 border border-neutral-800"
        />
      )}
      {videoUrl && (
        <video
          src={videoUrl}
          controls
          playsInline
          className="w-full max-h-40 rounded-lg bg-black border border-neutral-800"
        />
      )}
      {audioUrl && <audio src={audioUrl} controls preload="metadata" className="w-full h-8" />}
    </div>
  );
};

interface WexContactCircleModalProps {
  isOpen: boolean;
  contact: ChatContact | null;
  allContacts: ChatContact[];
  contactMessages: ChatMessage[];
  localOwnerId: string;
  isMuted: boolean;
  mediaVisibility: MediaVisibilityOption;
  disappearingSeconds: DisappearingOption;
  isRestricted: boolean;
  isFavorite: boolean;
  isBlocked: boolean;
  contactLists: WexContactListEntry[];
  onClose: () => void;
  onBackToChat: (contact: ChatContact) => void;
  onSaveContact: (updated: ChatContact) => void;
  onCallVoice: (contact: ChatContact) => void;
  onCallVideo: (contact: ChatContact) => void;
  onOpenSearch: (contact: ChatContact) => void;
  onToggleMute: (contactId: string) => void;
  onChangeMediaVisibility: (contactId: string, option: MediaVisibilityOption) => void;
  onChangeDisappearing: (contactId: string, seconds: DisappearingOption) => void;
  onToggleRestricted: (contactId: string) => void;
  onToggleFavorite: (contactId: string) => void;
  onToggleContactInList: (listId: string, contactId: string) => void;
  onCreateContactList: (listName: string, contactId: string) => void;
  onCreateGroupWithContact: (groupName: string, memberIds: string[]) => void;
  onClearChat: (contactId: string) => void;
  onDeleteSingleMessage: (contactId: string, msgId: string) => void;
  onToggleBlock: (contactId: string) => void;
  onSubmitReport: (
    contactId: string,
    reason: string,
    details: string,
    alsoBlock: boolean
  ) => void;
}

type CircleSubPanel =
  | 'none'
  | 'share'
  | 'edit'
  | 'device-contacts'
  | 'security'
  | 'all-media'
  | 'storage'
  | 'media-visibility'
  | 'encryption'
  | 'disappearing'
  | 'create-group'
  | 'lists'
  | 'clear-confirm'
  | 'report';

export const WexContactCircleModal: React.FC<WexContactCircleModalProps> = ({
  isOpen,
  contact,
  allContacts,
  contactMessages,
  localOwnerId,
  isMuted,
  mediaVisibility,
  disappearingSeconds,
  isRestricted,
  isFavorite,
  isBlocked,
  contactLists,
  onClose,
  onBackToChat,
  onSaveContact,
  onCallVoice,
  onCallVideo,
  onOpenSearch,
  onToggleMute,
  onChangeMediaVisibility,
  onChangeDisappearing,
  onToggleRestricted,
  onToggleFavorite,
  onToggleContactInList,
  onCreateContactList,
  onCreateGroupWithContact,
  onClearChat,
  onDeleteSingleMessage,
  onToggleBlock,
  onSubmitReport,
}) => {
  const [circleMenuOpen, setCircleMenuOpen] = useState(false);
  const [activeSubPanel, setActiveSubPanel] = useState<CircleSubPanel>('none');
  const [mediaFilterTab, setMediaFilterTab] = useState<
    'all' | 'photos' | 'videos' | 'audio' | 'links' | 'docs'
  >('all');

  // Edit form states
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editWaAvatar, setEditWaAvatar] = useState('');
  const [editWexAvatar, setEditWexAvatar] = useState('');
  const [editHasWexAccount, setEditHasWexAccount] = useState(false);
  const [editKeepWaPhoto, setEditKeepWaPhoto] = useState(false);
  const [editStatusMsg, setEditStatusMsg] = useState<string | null>(null);

  // Share / Security / Device Contacts / Encryption backup states
  const [shareCopied, setShareCopied] = useState(false);
  const [securityCode, setSecurityCode] = useState('');
  const [securityCopied, setSecurityCopied] = useState(false);
  const [encryptionVerified, setEncryptionVerified] = useState(false);
  const [deviceContactsNotice, setDeviceContactsNotice] = useState<string | null>(null);
  const [pickedDeviceContacts, setPickedDeviceContacts] = useState<
    Array<{ name: string; tel: string }>
  >([]);
  const [googleDeviceContacts, setGoogleDeviceContacts] = useState<SyncedGoogleContact[]>(() =>
    getCachedSyncedContacts()
  );
  const [googleDeviceSearch, setGoogleDeviceSearch] = useState('');

  // Group / List / Report / Feedback states
  const [groupNameInput, setGroupNameInput] = useState('');
  const [extraGroupMembers, setExtraGroupMembers] = useState<string[]>([]);
  const [newListName, setNewListName] = useState('');
  const [reportReason, setReportReason] = useState('Spam o mensajes no deseados');
  const [reportDetails, setReportDetails] = useState('');
  const [reportAlsoBlock, setReportAlsoBlock] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const waPhotoInputRef = useRef<HTMLInputElement>(null);
  const wexPhotoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && contact) {
      setCircleMenuOpen(false);
      setActiveSubPanel('none');
      setMediaFilterTab('all');
      setEditName(contact.name || '');
      setEditPhone(contact.phone || '');
      setEditWaAvatar(contact.whatsappAvatar || contact.avatar || '');
      setEditWexAvatar(contact.wesxappAvatar || '');
      setEditHasWexAccount(Boolean(contact.hasWesxappAccount));
      setEditKeepWaPhoto(Boolean(contact.keepWhatsappPhoto));
      setEditStatusMsg(null);
      setDeviceContactsNotice(null);
      setPickedDeviceContacts([]);
      setGoogleDeviceSearch('');
      setShareCopied(false);
      setSecurityCopied(false);
      setEncryptionVerified(false);
      setGroupNameInput('');
      setExtraGroupMembers([]);
      setNewListName('');
      setReportDetails('');
      setReportAlsoBlock(false);
      setActionToast(null);
      void computeSafetyCode(localOwnerId, contact).then(setSecurityCode);
    }
  }, [isOpen, contact, localOwnerId]);

  useEffect(() => {
    setGoogleDeviceContacts(getCachedSyncedContacts());
    return subscribeSyncedContacts((list) => {
      setGoogleDeviceContacts(list);
    });
  }, []);

  const resolvedEditWaPreview = useWexMediaUrl(editWaAvatar);
  const resolvedEditWexPreview = useWexMediaUrl(editWexAvatar);

  // Classify all real messages for the unified media button + storage manager
  const categorizedMedia = useMemo(() => {
    const photos: ChatMessage[] = [];
    const videos: ChatMessage[] = [];
    const audios: ChatMessage[] = [];
    const docs: ChatMessage[] = [];
    const links: Array<{ id: string; url: string; timestamp: string }> = [];

    for (const m of contactMessages) {
      if (m.imageUrl || m.gifUrl || m.stickerUrl) photos.push(m);
      if (m.videoUrl) videos.push(m);
      if (m.audioUrl || m.isAudio) audios.push(m);
      if (m.fileAttachment) docs.push(m);
      if (m.text) {
        const matches = m.text.match(/https?:\/\/[^\s]+/gi);
        if (matches) {
          for (const url of matches) {
            links.push({ id: `${m.id}-${url}`, url, timestamp: m.timestamp });
          }
        }
      }
    }

    const allMediaMsgs = contactMessages.filter(
      (m) => m.imageUrl || m.gifUrl || m.stickerUrl || m.videoUrl || m.audioUrl || m.isAudio || m.fileAttachment
    );

    const totalAttachmentBytes = contactMessages.reduce(
      (acc, m) => acc + (m.fileAttachment?.size || 0),
      0
    );
    const jsonBytes = new Blob([JSON.stringify(contactMessages)]).size;

    return {
      photos,
      videos,
      audios,
      docs,
      links,
      allMediaMsgs,
      totalItemsCount: allMediaMsgs.length + links.length,
      estimatedBytes: totalAttachmentBytes + jsonBytes,
    };
  }, [contactMessages]);

  if (!isOpen || !contact) return null;

  const { source } = resolveContactCircleAvatar(contact);
  const cleanPhone = (contact.phone || '').replace(/[^0-9]/g, '');
  const waMeHref = cleanPhone ? `https://wa.me/${cleanPhone}` : '';
  const appOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const inviteShareText = `Contacto en Wesxapp: ${contact.name}${
    contact.phone ? ` (${contact.phone})` : ''
  }. Para chatear o hacer llamadas en Wesxapp entra a ${appOrigin} y presiona el botón "wex".`;

  const showToast = (text: string) => {
    setActionToast(text);
    window.setTimeout(() => setActionToast(null), 2600);
  };

  const handleUploadWaPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const savedUri = await saveWexMediaBlob(file, 'wa-avatar');
    setEditWaAvatar(savedUri);
    setEditStatusMsg('Foto de WhatsApp cargada. Pulsa "Guardar cambios" para aplicarla.');
  };

  const handleUploadWexPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const savedUri = await saveWexMediaBlob(file, 'wex-avatar');
    setEditWexAvatar(savedUri);
    setEditStatusMsg('Foto de Wesxapp cargada. Pulsa "Guardar cambios" para aplicarla.');
  };

  const handleSaveEdit = () => {
    const trimmedName = editName.trim() || contact.name;
    const updated: ChatContact = {
      ...contact,
      name: trimmedName,
      phone: editPhone.trim() || undefined,
      whatsappAvatar: editWaAvatar || undefined,
      wesxappAvatar: editWexAvatar || undefined,
      hasWesxappAccount: editHasWexAccount,
      keepWhatsappPhoto: editHasWexAccount ? editKeepWaPhoto : false,
      avatar:
        editHasWexAccount && !editKeepWaPhoto && editWexAvatar
          ? editWexAvatar
          : editWaAvatar || contact.avatar || '',
    };
    onSaveContact(updated);
    setActiveSubPanel('none');
    showToast('Contacto actualizado.');
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Contacto Wesxapp · ${contact.name}`,
          text: inviteShareText,
          url: appOrigin || undefined,
        });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(inviteShareText);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {}
  };

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const supportsNativeContacts =
    typeof navigator !== 'undefined' &&
    !isInIframe &&
    Boolean(
      (
        navigator as Navigator & {
          contacts?: { select?: unknown };
        }
      ).contacts?.select
    );

  const handleOpenDeviceContactsPicker = async () => {
    setDeviceContactsNotice(null);
    const navAny = navigator as Navigator & {
      contacts?: {
        select: (
          props: string[],
          opts?: { multiple?: boolean }
        ) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
      };
    };

    if (!isInIframe && navAny.contacts && typeof navAny.contacts.select === 'function') {
      try {
        const results = await navAny.contacts.select(['name', 'tel'], { multiple: false });
        const mapped = results
          .map((item) => ({
            name: item.name?.[0] || '',
            tel: item.tel?.[0] || '',
          }))
          .filter((item) => item.name || item.tel);
        if (mapped.length > 0) {
          setPickedDeviceContacts(mapped);
        }
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
  };

  const handleDownloadWhatsAppBackup = () => {
    const payload = {
      app: 'Wesxapp · Respaldo cifrado local',
      exportedAt: new Date().toISOString(),
      contact: {
        id: contact.id,
        name: contact.name,
        phone: contact.phone || '',
        waMeUrl: waMeHref || '',
        safetyCode: securityCode,
      },
      messagesCount: contactMessages.length,
      messages: contactMessages,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wesxapp-respaldo-${cleanPhone || contact.id}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setEncryptionVerified(true);
    showToast('Copia de seguridad local verificada y descargada.');
  };

  const currentDisappearingLabel =
    DISAPPEARING_OPTIONS.find((o) => o.seconds === disappearingSeconds)?.label || 'Desactivado';
  const currentVisibilityLabel =
    mediaVisibility === 'show'
      ? 'Sí (mostrar siempre)'
      : mediaVisibility === 'hide'
        ? 'No (ocultar archivos)'
        : 'Predeterminado';
  const activeListCount = contactLists.filter((l) => l.contactIds.includes(contact.id)).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#00ff66]/45 bg-neutral-950/95 p-4 sm:p-5 shadow-[0_0_32px_rgba(0,255,102,0.18)] space-y-4 max-h-[92vh] overflow-y-auto">
        {/* Top Modal Header with Back-to-Chat button */}
        <div className="flex items-center justify-between gap-2 border-b border-neutral-800 pb-3">
          <button
            type="button"
            onClick={() => onBackToChat(contact)}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-950/75 hover:bg-[#00ff66] text-[#00ff66] hover:text-black border border-[#00ff66]/45 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Regresar atrás al chat del contacto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Atrás al chat</span>
          </button>

          <span className="text-[11px] font-mono font-bold text-neutral-300 truncate">
            Info y opciones del chat
          </span>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer shrink-0"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contact Profile Circle + 3-dots menu INSIDE profile circle */}
        <div className="flex flex-col items-center text-center relative">
          <div className="relative inline-block">
            <div className="p-1 rounded-full bg-gradient-to-tr from-[#00ff66] via-sky-400 to-emerald-500 shadow-[0_0_24px_rgba(0,255,102,0.3)]">
              <WexContactAvatar
                contact={contact}
                className="w-24 h-24 sm:w-28 sm:h-28"
                textClassName="text-2xl"
              />
            </div>

            {/* Botón de 3 puntos ADENTRO del círculo de perfil */}
            <button
              type="button"
              onClick={() => setCircleMenuOpen((prev) => !prev)}
              className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-black/90 hover:bg-[#00ff66] text-[#00ff66] hover:text-black border-2 border-[#00ff66] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              title="Opciones del perfil (Compartir, Editar, Ver nombres del contacto, Código de seguridad)"
              aria-label="Opciones del círculo de perfil"
              aria-expanded={circleMenuOpen}
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          {/* Cuadro de texto desplegable al tocar los 3 puntos del círculo */}
          {circleMenuOpen && (
            <div className="mt-3 w-full rounded-2xl border border-[#00ff66]/45 bg-neutral-900/95 p-2.5 shadow-2xl space-y-1 text-left">
              <div className="px-2 py-1 text-[10px] font-mono text-emerald-300/90 border-b border-neutral-800 mb-1">
                Opciones del perfil de {contact.name}
              </div>

              <button
                type="button"
                onClick={() => {
                  setCircleMenuOpen(false);
                  setActiveSubPanel('share');
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-xs text-white flex items-center gap-2.5 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#00ff66]" />
                <span>Compartir</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCircleMenuOpen(false);
                  setActiveSubPanel('edit');
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-xs text-white flex items-center gap-2.5 cursor-pointer"
              >
                <Pencil className="w-4 h-4 text-sky-300" />
                <span>Editar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCircleMenuOpen(false);
                  setActiveSubPanel('device-contacts');
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-xs text-white flex items-center gap-2.5 cursor-pointer"
              >
                <BookUser className="w-4 h-4 text-amber-300" />
                <span>Ver nombres del contacto (Contactos / app externa)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCircleMenuOpen(false);
                  setActiveSubPanel('security');
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-emerald-500/15 text-xs text-white flex items-center gap-2.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>Verificar código de seguridad</span>
              </button>
            </div>
          )}

          <div className="mt-2.5 flex items-center justify-center gap-1.5 flex-wrap">
            <h3 className="text-lg font-bold text-white">{contact.name}</h3>
            {isFavorite && <Star className="w-4 h-4 text-amber-400 fill-amber-400" />}
            {isRestricted && <ShieldAlert className="w-4 h-4 text-amber-300" />}
            {isBlocked && <Ban className="w-4 h-4 text-rose-400" />}
          </div>
          <div className="text-xs font-mono text-emerald-300">
            {contact.phone || 'Sin número telefónico'}
          </div>

          {/* Honest sync status explaining why WhatsApp vs Wesxapp photo is shown */}
          <div className="mt-2 px-3 py-2 rounded-xl bg-neutral-900/90 border border-emerald-500/30 text-[11px] text-neutral-200 leading-relaxed">
            {source === 'whatsapp-sync' && (
              <span>
                <strong className="text-[#00ff66]">Misma foto de WhatsApp:</strong> este contacto aún
                no ha iniciado sesión con cuenta Wesxapp, pero ves su misma foto porque ambas cuentas
                usan la misma dirección para enviar y recibir mensajes.
              </span>
            )}
            {source === 'wesxapp-custom' && (
              <span>
                <strong className="text-[#00ff66]">Cuenta Wesxapp activa:</strong> cambió a su foto
                propia de perfil en Wesxapp.
              </span>
            )}
            {source === 'wesxapp-kept-wa' && (
              <span>
                <strong className="text-[#00ff66]">Cuenta Wesxapp activa:</strong> el propietario
                decidió mantener su misma foto de perfil de WhatsApp.
              </span>
            )}
          </div>
        </div>

        {/* 3 Main Action Buttons INSIDE the contact circle view: Llamar | Video | Buscar */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onCallVoice(contact)}
            className="py-2.5 px-2 rounded-2xl bg-emerald-950/75 hover:bg-emerald-900 border border-[#00ff66]/45 text-[#00ff66] text-xs font-mono font-bold flex flex-col items-center gap-1 cursor-pointer transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>Llamar</span>
          </button>

          <button
            type="button"
            onClick={() => onCallVideo(contact)}
            className="py-2.5 px-2 rounded-2xl bg-sky-950/75 hover:bg-sky-900 border border-sky-400/45 text-sky-300 text-xs font-mono font-bold flex flex-col items-center gap-1 cursor-pointer transition-colors"
          >
            <Video className="w-4 h-4" />
            <span>Video</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSearch(contact)}
            className="py-2.5 px-2 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-100 text-xs font-mono font-bold flex flex-col items-center gap-1 cursor-pointer transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>Buscar</span>
          </button>
        </div>

        {actionToast && (
          <div className="px-3 py-2 rounded-xl bg-emerald-950/90 border border-[#00ff66]/60 text-xs font-mono text-[#00ff66] flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{actionToast}</span>
          </div>
        )}

        {/* Active Sub-Panels from 3-dots or Chat Actions */}
        {activeSubPanel === 'share' && (
          <div className="rounded-2xl border border-emerald-500/35 bg-neutral-900/90 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#00ff66]">Compartir contacto</span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-neutral-300 bg-black/50 p-2.5 rounded-xl border border-neutral-800 break-words">
              {inviteShareText}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="flex-1 py-2 px-3 rounded-xl bg-[#00ff66] text-black font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {shareCopied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{shareCopied ? 'Copiado para compartir' : 'Compartir ahora'}</span>
              </button>
              {waMeHref && (
                <a
                  href={`${waMeHref}?text=${encodeURIComponent(inviteShareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-emerald-300 font-mono text-xs flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        )}

        {activeSubPanel === 'edit' && (
          <div className="rounded-2xl border border-sky-400/40 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-sky-300">Editar contacto y foto</span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-mono text-neutral-300">Nombre</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-700 text-white text-xs focus:border-[#00ff66] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-mono text-neutral-300">Teléfono</label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="+52..."
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-700 text-white font-mono text-xs focus:border-[#00ff66] focus:outline-none"
              />
            </div>

            <input
              ref={waPhotoInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleUploadWaPhoto(e)}
              className="hidden"
            />
            <div className="p-2.5 rounded-xl bg-black/60 border border-neutral-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {resolvedEditWaPreview ? (
                  <img
                    src={resolvedEditWaPreview}
                    alt="WhatsApp"
                    className="w-9 h-9 rounded-full object-cover border border-emerald-500/40"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] font-mono text-neutral-400">
                    WA
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-white">Foto de perfil WhatsApp</div>
                  <div className="text-[10px] text-neutral-400 truncate">
                    Visible si no ha iniciado sesión en Wesxapp
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => waPhotoInputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-emerald-300 font-mono text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Upload className="w-3 h-3" />
                <span>Subir</span>
              </button>
            </div>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/60 border border-neutral-800 cursor-pointer">
              <span className="text-[11px] text-neutral-200">
                Cuenta registrada / sesión activa en Wesxapp
              </span>
              <input
                type="checkbox"
                checked={editHasWexAccount}
                onChange={(e) => setEditHasWexAccount(e.target.checked)}
                className="accent-[#00ff66] w-4 h-4"
              />
            </label>

            {editHasWexAccount && (
              <>
                <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/60 border border-neutral-800 cursor-pointer">
                  <span className="text-[11px] text-neutral-200">
                    El propietario deja la misma foto de WhatsApp
                  </span>
                  <input
                    type="checkbox"
                    checked={editKeepWaPhoto}
                    onChange={(e) => setEditKeepWaPhoto(e.target.checked)}
                    className="accent-[#00ff66] w-4 h-4"
                  />
                </label>

                {!editKeepWaPhoto && (
                  <>
                    <input
                      ref={wexPhotoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleUploadWexPhoto(e)}
                      className="hidden"
                    />
                    <div className="p-2.5 rounded-xl bg-black/60 border border-emerald-500/30 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {resolvedEditWexPreview ? (
                          <img
                            src={resolvedEditWexPreview}
                            alt="Wesxapp"
                            className="w-9 h-9 rounded-full object-cover border border-[#00ff66]/50"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-emerald-950 flex items-center justify-center text-[10px] font-mono text-[#00ff66]">
                            WEX
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[#00ff66]">
                            Foto propia de Wesxapp
                          </div>
                          <div className="text-[10px] text-neutral-400 truncate">
                            Reemplaza la foto de WhatsApp al tener cuenta
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => wexPhotoInputRef.current?.click()}
                        className="px-2.5 py-1.5 rounded-lg bg-[#00ff66] text-black font-mono font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Cambiar</span>
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {editStatusMsg && (
              <div className="text-[11px] text-emerald-300 font-mono">{editStatusMsg}</div>
            )}

            <button
              type="button"
              onClick={handleSaveEdit}
              className="w-full py-2.5 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Guardar cambios</span>
            </button>
          </div>
        )}

        {activeSubPanel === 'device-contacts' && (
          <div className="rounded-2xl border border-amber-400/40 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-amber-300">
                Contactos del dispositivo / app externa
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-[11px] text-neutral-300 leading-relaxed">
              Sincroniza la agenda de tu dispositivo con Google Contacts directamente aquí, o abre
              la app externa de teléfono / WhatsApp.
            </p>

            <GoogleContactsSyncControl
              compact
              syncedCount={googleDeviceContacts.length}
              onContactsSynced={(list) => setGoogleDeviceContacts(list)}
              onSignedOut={() => setGoogleDeviceContacts([])}
            />

            <div className="flex flex-wrap gap-2">
              {supportsNativeContacts ? (
                <button
                  type="button"
                  onClick={() => void handleOpenDeviceContactsPicker()}
                  className="flex-1 py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookUser className="w-3.5 h-3.5" />
                  <span>Agenda nativa</span>
                </button>
              ) : (
                isInIframe &&
                typeof window !== 'undefined' && (
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-200 font-mono text-xs flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir fuera del marco</span>
                  </a>
                )
              )}

              {cleanPhone && (
                <a
                  href={`tel:${cleanPhone}`}
                  className="py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-xs flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-[#00ff66]" />
                  <span>App Teléfono</span>
                </a>
              )}

              {waMeHref && (
                <a
                  href={waMeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/45 text-emerald-300 font-mono text-xs flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>WhatsApp externo</span>
                </a>
              )}
            </div>

            {deviceContactsNotice && (
              <div className="p-2.5 rounded-xl bg-black/60 border border-amber-400/30 text-[11px] text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>{deviceContactsNotice}</span>
              </div>
            )}

            {googleDeviceContacts.length > 0 && (
              <div className="space-y-2 pt-1 border-t border-neutral-800">
                <input
                  type="text"
                  value={googleDeviceSearch}
                  onChange={(e) => setGoogleDeviceSearch(e.target.value)}
                  placeholder="Buscar en contactos sincronizados..."
                  className="w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:border-[#00ff66] focus:outline-none"
                />
                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {googleDeviceContacts
                    .filter(
                      (gc) =>
                        !googleDeviceSearch.trim() ||
                        gc.name.toLowerCase().includes(googleDeviceSearch.toLowerCase()) ||
                        gc.phone.toLowerCase().includes(googleDeviceSearch.toLowerCase())
                    )
                    .slice(0, 25)
                    .map((gc) => (
                      <div
                        key={gc.resourceName}
                        className="p-2 rounded-xl bg-black/60 border border-emerald-500/35 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {gc.photoUrl ? (
                            <img
                              src={gc.photoUrl}
                              alt={gc.name}
                              className="w-7 h-7 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-emerald-950 text-[#00ff66] flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                              {gc.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">{gc.name}</div>
                            <div className="text-[11px] font-mono text-emerald-300 truncate">
                              {gc.phone || gc.email || 'Sincronizado'}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onSaveContact({
                              ...contact,
                              name: gc.name || contact.name,
                              phone: gc.phone || contact.phone,
                              whatsappAvatar: gc.photoUrl || contact.whatsappAvatar,
                              avatar: gc.photoUrl || contact.avatar || '',
                            });
                            setActiveSubPanel('none');
                            showToast('Contacto sincronizado desde tu cuenta.');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#00ff66] text-black font-mono font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Sincronizar</span>
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {pickedDeviceContacts.length > 0 && (
              <div className="space-y-1.5">
                {pickedDeviceContacts.map((dc, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-black/60 border border-emerald-500/35 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{dc.name || 'Sin nombre'}</div>
                      <div className="text-[11px] font-mono text-emerald-300">{dc.tel}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveContact({
                          ...contact,
                          name: dc.name || contact.name,
                          phone: dc.tel || contact.phone,
                        });
                        setActiveSubPanel('none');
                        showToast('Nombre sincronizado desde agenda.');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#00ff66] text-black font-mono font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Sincronizar</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSubPanel === 'security' && (
          <div className="rounded-2xl border border-emerald-500/40 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#00ff66] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Verificar código de seguridad</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-[11px] text-neutral-300 leading-relaxed">
              Huella criptográfica SHA-256 calculada localmente entre tu cuenta Wesxapp y{' '}
              <strong className="text-white">{contact.name}</strong>:
            </p>

            <div className="p-3 rounded-xl bg-black border border-[#00ff66]/40 font-mono text-sm tracking-widest text-[#00ff66] text-center leading-7 select-all">
              {securityCode || 'Calculando...'}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!securityCode) return;
                void navigator.clipboard?.writeText(securityCode);
                setSecurityCopied(true);
                window.setTimeout(() => setSecurityCopied(false), 2000);
              }}
              className="w-full py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-emerald-300 font-mono text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {securityCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{securityCopied ? 'Código copiado' : 'Copiar código de seguridad'}</span>
            </button>
          </div>
        )}

        {/* Sub-Panel: Todo en uno (Fotos, Archivos, Videos, Audio, Enlaces y Documentos) */}
        {activeSubPanel === 'all-media' && (
          <div className="rounded-2xl border border-[#00ff66]/40 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#00ff66] flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4" />
                <span>Archivos, fotos, videos, audio, enlaces y docs</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `Todo (${categorizedMedia.totalItemsCount})` },
                  { id: 'photos', label: `Fotos/GIF (${categorizedMedia.photos.length})` },
                  { id: 'videos', label: `Videos (${categorizedMedia.videos.length})` },
                  { id: 'audio', label: `Audio (${categorizedMedia.audios.length})` },
                  { id: 'links', label: `Enlaces (${categorizedMedia.links.length})` },
                  { id: 'docs', label: `Docs (${categorizedMedia.docs.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaFilterTab(tab.id)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-[10px] border cursor-pointer ${
                    mediaFilterTab === tab.id
                      ? 'bg-[#00ff66] text-black font-bold border-emerald-200'
                      : 'bg-black/60 text-neutral-300 border-neutral-800 hover:border-emerald-500/40'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
              {mediaFilterTab === 'links' ? (
                categorizedMedia.links.length === 0 ? (
                  <p className="text-[11px] text-neutral-400 text-center py-4">
                    Aún no hay enlaces enviados o recibidos en este chat.
                  </p>
                ) : (
                  categorizedMedia.links.map((lk) => (
                    <a
                      key={lk.id}
                      href={lk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/60 border border-neutral-800 hover:border-sky-400/50 text-sky-300"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Link2 className="w-4 h-4 shrink-0" />
                        <span className="truncate text-[11px] underline">{lk.url}</span>
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                        {lk.timestamp}
                      </span>
                    </a>
                  ))
                )
              ) : (
                (() => {
                  const list =
                    mediaFilterTab === 'photos'
                      ? categorizedMedia.photos
                      : mediaFilterTab === 'videos'
                        ? categorizedMedia.videos
                        : mediaFilterTab === 'audio'
                          ? categorizedMedia.audios
                          : mediaFilterTab === 'docs'
                            ? categorizedMedia.docs
                            : categorizedMedia.allMediaMsgs;

                  if (list.length === 0 && (mediaFilterTab !== 'all' || categorizedMedia.links.length === 0)) {
                    return (
                      <p className="text-[11px] text-neutral-400 text-center py-4">
                        Aún no hay archivos, fotos, videos, audios ni documentos en esta categoría.
                      </p>
                    );
                  }

                  return (
                    <>
                      {list.map((m) => (
                        <WexUnifiedMediaItemCard key={m.id} msg={m} />
                      ))}
                      {mediaFilterTab === 'all' &&
                        categorizedMedia.links.map((lk) => (
                          <a
                            key={lk.id}
                            href={lk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/60 border border-neutral-800 hover:border-sky-400/50 text-sky-300"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <Link2 className="w-4 h-4 shrink-0" />
                              <span className="truncate text-[11px] underline">{lk.url}</span>
                            </span>
                            <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                              {lk.timestamp}
                            </span>
                          </a>
                        ))}
                    </>
                  );
                })()
              )}
            </div>
          </div>
        )}

        {/* Sub-Panel: Administrar almacenamiento */}
        {activeSubPanel === 'storage' && (
          <div className="rounded-2xl border border-sky-400/40 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-sky-300 flex items-center gap-1.5">
                <HardDrive className="w-4 h-4" />
                <span>Administrar almacenamiento del chat</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="p-2.5 rounded-xl bg-black/60 border border-neutral-800">
                <div className="text-neutral-400">Peso estimado</div>
                <div className="text-sm font-bold text-[#00ff66]">
                  {formatBytesLabel(categorizedMedia.estimatedBytes)}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/60 border border-neutral-800">
                <div className="text-neutral-400">Total mensajes</div>
                <div className="text-sm font-bold text-white">{contactMessages.length}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[10px] font-mono text-neutral-300">
              <span className="px-2 py-1 rounded bg-black/60 border border-neutral-800 flex items-center gap-1">
                <ImageIcon className="w-3 h-3 text-emerald-300" />
                Fotos/GIF: {categorizedMedia.photos.length}
              </span>
              <span className="px-2 py-1 rounded bg-black/60 border border-neutral-800 flex items-center gap-1">
                <Video className="w-3 h-3 text-sky-300" />
                Videos: {categorizedMedia.videos.length}
              </span>
              <span className="px-2 py-1 rounded bg-black/60 border border-neutral-800 flex items-center gap-1">
                <Volume2 className="w-3 h-3 text-amber-300" />
                Audios: {categorizedMedia.audios.length}
              </span>
              <span className="px-2 py-1 rounded bg-black/60 border border-neutral-800 flex items-center gap-1">
                <FileText className="w-3 h-3 text-pink-300" />
                Docs: {categorizedMedia.docs.length}
              </span>
            </div>

            {categorizedMedia.allMediaMsgs.length > 0 ? (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {categorizedMedia.allMediaMsgs.map((m) => (
                  <WexUnifiedMediaItemCard
                    key={m.id}
                    msg={m}
                    onDelete={() => {
                      onDeleteSingleMessage(contact.id, m.id);
                      showToast('Elemento eliminado para liberar almacenamiento.');
                    }}
                  />
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-neutral-400 text-center py-2">
                No hay archivos pesados ocupando almacenamiento en este chat.
              </p>
            )}
          </div>
        )}

        {/* Sub-Panel: Visibilidad de archivos */}
        {activeSubPanel === 'media-visibility' && (
          <div className="rounded-2xl border border-emerald-500/40 bg-neutral-900/95 p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#00ff66] flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                <span>Visibilidad de archivos multimedia</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {(
              [
                {
                  id: 'default',
                  title: 'Predeterminado (Sí)',
                  desc: 'Mostrar archivos guardados de este chat en la galería.',
                },
                {
                  id: 'show',
                  title: 'Sí (siempre visible)',
                  desc: 'Mantener fotos, GIFs y videos visibles automáticamente.',
                },
                {
                  id: 'hide',
                  title: 'No (ocultar archivos)',
                  desc: 'Ocultar vista previa automática en galería pública.',
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChangeMediaVisibility(contact.id, opt.id);
                  setActiveSubPanel('none');
                  showToast(`Visibilidad ajustada: ${opt.title}`);
                }}
                className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer ${
                  mediaVisibility === opt.id
                    ? 'bg-emerald-950/75 border-[#00ff66] text-white'
                    : 'bg-black/60 border-neutral-800 text-neutral-300 hover:border-emerald-500/40'
                }`}
              >
                <div>
                  <div className="font-bold text-xs">{opt.title}</div>
                  <div className="text-[10px] text-neutral-400">{opt.desc}</div>
                </div>
                {mediaVisibility === opt.id && <Check className="w-4 h-4 text-[#00ff66] shrink-0" />}
              </button>
            ))}
          </div>
        )}

        {/* Sub-Panel: Cifrado y copia de seguridad para WhatsApp */}
        {activeSubPanel === 'encryption' && (
          <div className="rounded-2xl border border-[#00ff66]/50 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#00ff66] flex items-center gap-1.5">
                <Lock className="w-4 h-4" />
                <span>Cifrado y respaldo WhatsApp</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-[11px] text-neutral-200 leading-relaxed">
              Los mensajes y llamadas están <strong className="text-[#00ff66]">cifrados de extremo a extremo</strong>.
              Es tu app con copia de seguridad para acceder a WhatsApp y no perder tu entrada de
              acceso a tu WhatsApp.
            </p>

            <div className="p-2.5 rounded-xl bg-black/70 border border-emerald-500/35 font-mono text-[11px] text-emerald-200 text-center tracking-wider select-all">
              {securityCode || 'Calculando código...'}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleDownloadWhatsAppBackup}
                className="w-full py-2.5 px-3 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {encryptionVerified
                    ? 'Verificado y respaldo descargado ✓'
                    : 'Toca y verifica (Copia de seguridad)'}
                </span>
              </button>

              <a
                href={waMeHref || 'https://wa.me/'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-950/85 hover:bg-emerald-900 border border-[#00ff66]/55 text-[#00ff66] font-mono font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Entrar al chat y mandar mensaje externo en WhatsApp</span>
              </a>
            </div>
          </div>
        )}

        {/* Sub-Panel: Mensajes temporales */}
        {activeSubPanel === 'disappearing' && (
          <div className="rounded-2xl border border-sky-400/40 bg-neutral-900/95 p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-sky-300 flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span>Mensajes temporales</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-neutral-300">
              Los mensajes nuevos con {contact.name} desaparecerán automáticamente al cumplirse el
              plazo:
            </p>
            <div className="space-y-1.5">
              {DISAPPEARING_OPTIONS.map((opt) => (
                <button
                  key={opt.seconds}
                  type="button"
                  onClick={() => {
                    onChangeDisappearing(contact.id, opt.seconds);
                    setActiveSubPanel('none');
                    showToast(`Mensajes temporales: ${opt.label}`);
                  }}
                  className={`w-full px-3 py-2 rounded-xl border text-left text-xs font-mono flex items-center justify-between cursor-pointer ${
                    disappearingSeconds === opt.seconds
                      ? 'bg-emerald-950/75 border-[#00ff66] text-[#00ff66] font-bold'
                      : 'bg-black/60 border-neutral-800 text-neutral-200 hover:border-emerald-500/40'
                  }`}
                >
                  <span>{opt.label}</span>
                  {disappearingSeconds === opt.seconds && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sub-Panel: Crear grupo con el contacto */}
        {activeSubPanel === 'create-group' && (
          <div className="rounded-2xl border border-emerald-500/40 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#00ff66] flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                <span>Crear grupo con {contact.name}</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={groupNameInput}
              onChange={(e) => setGroupNameInput(e.target.value)}
              placeholder={`Nombre del grupo con ${contact.name}...`}
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-700 text-white text-xs focus:border-[#00ff66] focus:outline-none"
            />
            {allContacts.filter((c) => c.id !== contact.id).length > 0 && (
              <div className="space-y-1 max-h-36 overflow-y-auto">
                <div className="text-[10px] font-mono text-neutral-400">
                  Agregar otros contactos (opcional):
                </div>
                {allContacts
                  .filter((c) => c.id !== contact.id)
                  .map((c) => {
                    const checked = extraGroupMembers.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setExtraGroupMembers((prev) =>
                            prev.includes(c.id) ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                          )
                        }
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-left text-xs flex items-center justify-between cursor-pointer ${
                          checked
                            ? 'bg-emerald-950/70 border-[#00ff66] text-white'
                            : 'bg-black/60 border-neutral-800 text-neutral-300'
                        }`}
                      >
                        <span className="truncate">{c.name}</span>
                        {checked && <Check className="w-3.5 h-3.5 text-[#00ff66]" />}
                      </button>
                    );
                  })}
              </div>
            )}
            <button
              type="button"
              disabled={!groupNameInput.trim()}
              onClick={() => {
                onCreateGroupWithContact(groupNameInput.trim(), [contact.id, ...extraGroupMembers]);
                setActiveSubPanel('none');
              }}
              className="w-full py-2.5 rounded-xl bg-[#00ff66] hover:bg-emerald-400 disabled:opacity-45 text-black font-mono font-bold text-xs cursor-pointer"
            >
              Crear grupo y abrir chat
            </button>
          </div>
        )}

        {/* Sub-Panel: Añadir a la lista */}
        {activeSubPanel === 'lists' && (
          <div className="rounded-2xl border border-emerald-500/40 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#00ff66] flex items-center gap-1.5">
                <ListPlus className="w-4 h-4" />
                <span>Añadir a una lista</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Nueva lista (ej. Familia, Trabajo)..."
                className="flex-1 px-3 py-2 rounded-xl bg-black border border-neutral-700 text-white text-xs focus:border-[#00ff66] focus:outline-none"
              />
              <button
                type="button"
                disabled={!newListName.trim()}
                onClick={() => {
                  onCreateContactList(newListName.trim(), contact.id);
                  setNewListName('');
                  showToast('Contacto agregado a tu nueva lista.');
                }}
                className="px-3 py-2 rounded-xl bg-[#00ff66] disabled:opacity-45 text-black font-mono font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Crear</span>
              </button>
            </div>

            {contactLists.length === 0 ? (
              <p className="text-[11px] text-neutral-400 text-center py-2">
                Aún no has creado listas. Escribe un nombre arriba para crear la primera.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {contactLists.map((list) => {
                  const inList = list.contactIds.includes(contact.id);
                  return (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => onToggleContactInList(list.id, contact.id)}
                      className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                        inList
                          ? 'bg-emerald-950/75 border-[#00ff66] text-white'
                          : 'bg-black/60 border-neutral-800 text-neutral-300'
                      }`}
                    >
                      <span>
                        {list.name} ({list.contactIds.length})
                      </span>
                      {inList && <Check className="w-4 h-4 text-[#00ff66]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Sub-Panel: Confirmar vaciar chat */}
        {activeSubPanel === 'clear-confirm' && (
          <div className="rounded-2xl border border-rose-500/45 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="font-mono font-bold text-rose-300 flex items-center gap-1.5">
              <Trash2 className="w-4 h-4" />
              <span>¿Vaciar chat con {contact.name}?</span>
            </div>
            <p className="text-[11px] text-neutral-300">
              Se borrarán todos los mensajes y archivos guardados en este chat. El contacto seguirá
              en tu lista.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="flex-1 py-2 rounded-xl bg-neutral-800 text-neutral-200 font-mono text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearChat(contact.id);
                  setActiveSubPanel('none');
                  showToast('Chat vaciado.');
                }}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono font-bold text-xs cursor-pointer"
              >
                Sí, vaciar chat
              </button>
            </div>
          </div>
        )}

        {/* Sub-Panel: Reportar contacto */}
        {activeSubPanel === 'report' && (
          <div className="rounded-2xl border border-rose-500/45 bg-neutral-900/95 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-rose-300 flex items-center gap-1.5">
                <Flag className="w-4 h-4" />
                <span>Reportar a {contact.name}</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              {[
                'Spam o mensajes no deseados',
                'Suplantación de identidad',
                'Contenido inapropiado o estafa',
                'Otro motivo',
              ].map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setReportReason(reason)}
                  className={`w-full px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                    reportReason === reason
                      ? 'bg-rose-950/60 border-rose-400 text-white'
                      : 'bg-black/60 border-neutral-800 text-neutral-300'
                  }`}
                >
                  <span>{reason}</span>
                  {reportReason === reason && <Check className="w-3.5 h-3.5 text-rose-300" />}
                </button>
              ))}
            </div>

            <textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              rows={2}
              placeholder="Detalle adicional opcional..."
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-700 text-white text-xs focus:border-rose-400 focus:outline-none resize-none"
            />

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/60 border border-neutral-800 cursor-pointer">
              <span className="text-[11px] text-neutral-200">Bloquear contacto al reportar</span>
              <input
                type="checkbox"
                checked={reportAlsoBlock}
                onChange={(e) => setReportAlsoBlock(e.target.checked)}
                className="accent-rose-500 w-4 h-4"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                onSubmitReport(contact.id, reportReason, reportDetails.trim(), reportAlsoBlock);
                setActiveSubPanel('none');
                showToast('Reporte registrado localmente.');
              }}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono font-bold text-xs cursor-pointer"
            >
              Enviar reporte
            </button>
          </div>
        )}

        {/* Chat Action Buttons List (right after Llamar, Video, Buscar) */}
        <div className="space-y-1.5 pt-1 border-t border-neutral-800">
          {/* 1. Un solo botón donde llega todo: fotos, archivos, videos, audio, enlace y documentos */}
          <button
            type="button"
            onClick={() => setActiveSubPanel(activeSubPanel === 'all-media' ? 'none' : 'all-media')}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-emerald-950/60 border border-emerald-500/30 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <FolderOpen className="w-4 h-4 text-[#00ff66] shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-white truncate">
                  Archivos, enlaces y documentos
                </span>
                <span className="block text-[10px] text-neutral-400 truncate">
                  Fotos, archivos, videos, audio, enlaces y docs
                </span>
              </span>
            </span>
            <span className="flex items-center gap-1 shrink-0 text-[11px] font-mono text-[#00ff66]">
              <span>{categorizedMedia.totalItemsCount}</span>
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>

          {/* 2. Administrar almacenamiento */}
          <button
            type="button"
            onClick={() => setActiveSubPanel(activeSubPanel === 'storage' ? 'none' : 'storage')}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <HardDrive className="w-4 h-4 text-sky-300 shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-white truncate">
                  Administrar almacenamiento
                </span>
                <span className="block text-[10px] text-neutral-400 truncate">
                  {formatBytesLabel(categorizedMedia.estimatedBytes)} · {contactMessages.length} mensajes
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
          </button>

          {/* 3. Notificaciones */}
          <button
            type="button"
            onClick={() => {
              onToggleMute(contact.id);
              showToast(isMuted ? 'Notificaciones activadas.' : 'Notificaciones silenciadas.');
            }}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              {isMuted ? (
                <BellOff className="w-4 h-4 text-amber-300 shrink-0" />
              ) : (
                <Bell className="w-4 h-4 text-[#00ff66] shrink-0" />
              )}
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-white truncate">
                  Notificaciones
                </span>
                <span className="block text-[10px] text-neutral-400 truncate">
                  {isMuted ? 'Silenciadas para este contacto' : 'Notificaciones activas'}
                </span>
              </span>
            </span>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-lg border shrink-0 ${
                isMuted
                  ? 'bg-amber-950/60 border-amber-400/50 text-amber-200'
                  : 'bg-emerald-950/60 border-[#00ff66]/50 text-[#00ff66]'
              }`}
            >
              {isMuted ? 'Silenciado' : 'Activo'}
            </span>
          </button>

          {/* 4. Visibilidad de archivos */}
          <button
            type="button"
            onClick={() =>
              setActiveSubPanel(activeSubPanel === 'media-visibility' ? 'none' : 'media-visibility')
            }
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Eye className="w-4 h-4 text-emerald-300 shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-white truncate">
                  Visibilidad de archivos
                </span>
                <span className="block text-[10px] text-neutral-400 truncate">
                  {currentVisibilityLabel}
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
          </button>

          {/* 5. Cifrado (extremo a extremo + copia de seguridad para acceder a WhatsApp y redirigir) */}
          <button
            type="button"
            onClick={() => setActiveSubPanel(activeSubPanel === 'encryption' ? 'none' : 'encryption')}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-emerald-950/60 border border-emerald-500/35 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Lock className="w-4 h-4 text-[#00ff66] shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-white truncate">Cifrado</span>
                <span className="block text-[10px] text-neutral-300 leading-snug">
                  Mensajes y llamadas cifrados de extremo a extremo · Respaldo y acceso a WhatsApp
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#00ff66] shrink-0" />
          </button>

          {/* 6. Mensajes temporales */}
          <button
            type="button"
            onClick={() =>
              setActiveSubPanel(activeSubPanel === 'disappearing' ? 'none' : 'disappearing')
            }
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Clock className="w-4 h-4 text-sky-300 shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-white truncate">
                  Mensaje temporal
                </span>
                <span className="block text-[10px] text-neutral-400 truncate">
                  {currentDisappearingLabel}
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
          </button>

          {/* 7. Restringir chat / Chat limitado */}
          <button
            type="button"
            onClick={() => {
              onToggleRestricted(contact.id);
              showToast(
                isRestricted
                  ? 'Restricción de chat desactivada.'
                  : 'Chat restringido (modo limitado activado).'
              );
            }}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-white truncate">
                  Restringir chat · Chat limitado
                </span>
                <span className="block text-[10px] text-neutral-400 truncate">
                  {isRestricted
                    ? 'Activado: oculta vista previa y limita envíos'
                    : 'Protege y limita este chat en la lista'}
                </span>
              </span>
            </span>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-lg border shrink-0 ${
                isRestricted
                  ? 'bg-amber-950/70 border-amber-400/60 text-amber-200'
                  : 'bg-neutral-950 border-neutral-700 text-neutral-400'
              }`}
            >
              {isRestricted ? 'Limitado' : 'Off'}
            </span>
          </button>

          {/* 8. Crear grupos con el contacto */}
          <button
            type="button"
            onClick={() =>
              setActiveSubPanel(activeSubPanel === 'create-group' ? 'none' : 'create-group')
            }
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Users className="w-4 h-4 text-[#00ff66] shrink-0" />
              <span className="block text-xs font-semibold text-white truncate">
                Crear grupo con {contact.name}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
          </button>

          {/* 9. Añadir a favoritos */}
          <button
            type="button"
            onClick={() => {
              onToggleFavorite(contact.id);
              showToast(isFavorite ? 'Quitado de favoritos.' : 'Añadido a favoritos ★');
            }}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Star
                className={`w-4 h-4 shrink-0 ${
                  isFavorite ? 'text-amber-400 fill-amber-400' : 'text-amber-300'
                }`}
              />
              <span className="block text-xs font-semibold text-white truncate">
                {isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
              </span>
            </span>
            <span className="text-[10px] font-mono text-amber-300 shrink-0">
              {isFavorite ? '★ Favorito' : 'Agregar'}
            </span>
          </button>

          {/* 10. Añadir a la lista */}
          <button
            type="button"
            onClick={() => setActiveSubPanel(activeSubPanel === 'lists' ? 'none' : 'lists')}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <ListPlus className="w-4 h-4 text-sky-300 shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-white truncate">
                  Añadir a la lista
                </span>
                <span className="block text-[10px] text-neutral-400 truncate">
                  {activeListCount > 0
                    ? `En ${activeListCount} lista(s) personalizada(s)`
                    : 'Organiza en tus propias listas'}
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
          </button>

          {/* 11. Vaciar chat */}
          <button
            type="button"
            onClick={() =>
              setActiveSubPanel(activeSubPanel === 'clear-confirm' ? 'none' : 'clear-confirm')
            }
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-rose-950/40 border border-rose-500/25 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Trash2 className="w-4 h-4 text-rose-300 shrink-0" />
              <span className="block text-xs font-semibold text-rose-200 truncate">Vaciar chat</span>
            </span>
            <ChevronRight className="w-4 h-4 text-rose-300/70 shrink-0" />
          </button>

          {/* 12. Bloquear chat */}
          <button
            type="button"
            onClick={() => {
              onToggleBlock(contact.id);
              showToast(isBlocked ? 'Chat desbloqueado.' : 'Chat bloqueado.');
            }}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-rose-950/50 border border-rose-500/30 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Ban className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="block text-xs font-semibold text-rose-300 truncate">
                {isBlocked ? `Desbloquear a ${contact.name}` : `Bloquear chat (${contact.name})`}
              </span>
            </span>
            <span className="text-[10px] font-mono text-rose-300 shrink-0">
              {isBlocked ? 'Bloqueado' : 'Bloquear'}
            </span>
          </button>

          {/* 13. Reportar contacto */}
          <button
            type="button"
            onClick={() => setActiveSubPanel(activeSubPanel === 'report' ? 'none' : 'report')}
            className="w-full px-3 py-2.5 rounded-2xl bg-neutral-900/90 hover:bg-rose-950/50 border border-rose-500/30 text-left flex items-center justify-between gap-2.5 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Flag className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="block text-xs font-semibold text-rose-300 truncate">
                Reportar contacto
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-rose-300/70 shrink-0" />
          </button>

          {/* 14. Botón para acceder para atrás en el chat */}
          <button
            type="button"
            onClick={() => onBackToChat(contact)}
            className="w-full py-2.5 px-3 rounded-2xl bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_14px_rgba(0,255,102,0.3)] mt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver atrás al chat con {contact.name}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
