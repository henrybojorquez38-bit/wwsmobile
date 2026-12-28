import React, { useEffect, useState } from 'react';
import {
  Phone,
  Video,
  Trash2,
  Cpu,
  Cookie,
  HardDrive,
  RefreshCw,
  PhoneOutgoing,
  PhoneIncoming,
  MessageSquare,
  Plus,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { ChatContact } from '../../types';
import {
  WexCallRecord,
  WexMemorySettings,
  WexMemoryTelemetry,
  clearWexDeviceCookies,
  collectWexMemoryTelemetry,
  formatBytesCompact,
  formatCallDuration,
  optimizeWexRamCache,
  syncWexDeviceCookies,
} from '../../utils/wexMemoryEngine';

interface WexCallHistoryPanelProps {
  activeSubTab: 'calls' | 'memory';
  contacts: ChatContact[];
  callHistory: WexCallRecord[];
  memorySettings: WexMemorySettings;
  onUpdateMemorySettings: (next: WexMemorySettings) => void;
  onStartCall: (contact: ChatContact, isVideo: boolean) => void;
  onOpenChatWithContact: (contactId: string) => void;
  onDeleteCallRecord: (id: string) => void;
  onClearCallHistory: () => void;
}

export const WexCallHistoryPanel: React.FC<WexCallHistoryPanelProps> = ({
  activeSubTab,
  contacts,
  callHistory,
  memorySettings,
  onUpdateMemorySettings,
  onStartCall,
  onOpenChatWithContact,
  onDeleteCallRecord,
  onClearCallHistory,
}) => {
  const [dialName, setDialName] = useState('');
  const [dialPhone, setDialPhone] = useState('');
  const [selectedContactId, setSelectedContactId] = useState<string>('');
  const [telemetry, setTelemetry] = useState<WexMemoryTelemetry | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const refreshTelemetry = async () => {
    const snap = await collectWexMemoryTelemetry(callHistory.length);
    setTelemetry(snap);
  };

  useEffect(() => {
    void refreshTelemetry();
  }, [callHistory.length, memorySettings]);

  const showFeedback = (msg: string) => {
    setActionFeedback(msg);
    window.setTimeout(() => {
      setActionFeedback((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleLaunchCustomCall = (isVideo: boolean) => {
    if (selectedContactId) {
      const existing = contacts.find((c) => c.id === selectedContactId);
      if (existing) {
        onStartCall(existing, isVideo);
        return;
      }
    }

    const cleanPhone = dialPhone.trim();
    const cleanName = dialName.trim() || (cleanPhone ? `Contacto (${cleanPhone})` : '');
    if (!cleanName) return;

    const adHocContact: ChatContact = {
      id: `wex-dial-${cleanPhone.replace(/[^0-9]/g, '') || Date.now()}`,
      name: cleanName,
      phone: cleanPhone || undefined,
      avatar: '',
      status: 'offline',
      about: cleanPhone || 'Llamada directa Wesxapp',
    };
    onStartCall(adHocContact, isVideo);
    setDialName('');
    setDialPhone('');
    setSelectedContactId('');
  };

  const handleOptimizeRam = () => {
    const count = optimizeWexRamCache();
    void refreshTelemetry();
    showFeedback(`Caché RAM optimizada (${count} bloques activos en memoria rápida).`);
  };

  const handleSyncCookiesNow = () => {
    if (!memorySettings.syncCookiesEnabled) {
      onUpdateMemorySettings({ ...memorySettings, syncCookiesEnabled: true });
    } else {
      syncWexDeviceCookies(callHistory, memorySettings);
    }
    void refreshTelemetry();
    showFeedback('Cookies de Wesxapp guardadas en el navegador / SO del dispositivo.');
  };

  const handleClearCookies = () => {
    clearWexDeviceCookies();
    void refreshTelemetry();
    showFeedback('Cookies de Wesxapp eliminadas del dispositivo (LDtel permanece intacto).');
  };

  if (activeSubTab === 'memory') {
    return (
      <div className="flex-1 overflow-y-auto px-2 sm:px-4 pt-2 pb-4 space-y-4">
        <div className="rounded-2xl border border-[#00ff66]/35 bg-black/70 backdrop-blur-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#00ff66]" />
                <span>Control de memoria RAM y cookies de Wesxapp</span>
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Almacenamiento e índice exclusivo de Wesxapp (wex), completamente aparte de LDtel.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refreshTelemetry()}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/35 text-xs text-emerald-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Actualizar lectura</span>
            </button>
          </div>

          {actionFeedback && (
            <div className="rounded-xl border border-[#00ff66]/50 bg-emerald-950/60 px-3.5 py-2 text-xs text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-[#00ff66] shrink-0" />
              <span>{actionFeedback}</span>
            </div>
          )}

          {/* Speed & Persistence Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-3.5 flex items-start justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#00ff66]" />
                  <span>Aceleración con caché en RAM</span>
                </div>
                <p className="text-[11px] text-neutral-400 mt-1">
                  Mantiene contactos, chats y llamadas de Wesxapp en memoria RAM para abrir al instante sin leer disco cada vez.
                </p>
              </div>
              <input
                type="checkbox"
                checked={memorySettings.ramCacheEnabled}
                onChange={(e) =>
                  onUpdateMemorySettings({
                    ...memorySettings,
                    ramCacheEnabled: e.target.checked,
                  })
                }
                className="mt-1 accent-[#00ff66] w-4 h-4 shrink-0 cursor-pointer"
              />
            </label>

            <label className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-3.5 flex items-start justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Cookie className="w-3.5 h-3.5 text-amber-300" />
                  <span>Guardar cookies en el SO / dispositivo</span>
                </div>
                <p className="text-[11px] text-neutral-400 mt-1">
                  Guarda en <code className="text-emerald-300">document.cookie</code> el índice ligero de llamadas y preferencias de memoria de Wesxapp.
                </p>
              </div>
              <input
                type="checkbox"
                checked={memorySettings.syncCookiesEnabled}
                onChange={(e) =>
                  onUpdateMemorySettings({
                    ...memorySettings,
                    syncCookiesEnabled: e.target.checked,
                  })
                }
                className="mt-1 accent-[#00ff66] w-4 h-4 shrink-0 cursor-pointer"
              />
            </label>
          </div>

          {/* Max Call History Retention Selector */}
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-white">
                Límite de registros en historial de llamadas Wesxapp
              </div>
              <div className="text-[11px] text-neutral-400">
                Mantiene acotado el uso de RAM y almacenamiento local.
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {([50, 100, 250] as const).map((limit) => (
                <button
                  key={limit}
                  type="button"
                  onClick={() =>
                    onUpdateMemorySettings({ ...memorySettings, maxCallRecords: limit })
                  }
                  className={`min-h-[36px] px-3 py-1 rounded-lg font-mono text-xs cursor-pointer border transition-colors ${
                    memorySettings.maxCallRecords === limit
                      ? 'bg-[#00ff66] text-black font-bold border-emerald-300'
                      : 'bg-neutral-950 text-neutral-300 border-neutral-700 hover:border-emerald-500/50'
                  }`}
                >
                  {limit}
                </button>
              ))}
            </div>
          </div>

          {/* Real Device Telemetry Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 space-y-1">
              <div className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#00ff66]" />
                <span>RAM del dispositivo</span>
              </div>
              <div className="font-mono font-bold text-white tabular-nums">
                {telemetry?.deviceRamGb !== null && telemetry?.deviceRamGb !== undefined
                  ? `${telemetry.deviceRamGb} GB`
                  : 'No expuesto por este navegador'}
              </div>
              <div className="text-[11px] text-neutral-500 font-mono">
                Heap JS:{' '}
                {telemetry?.jsHeapUsedBytes !== null && telemetry?.jsHeapUsedBytes !== undefined
                  ? `${formatBytesCompact(telemetry.jsHeapUsedBytes)} / ${formatBytesCompact(
                      telemetry.jsHeapLimitBytes
                    )}`
                  : 'No disponible'}
              </div>
            </div>

            <div className="rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 space-y-1">
              <div className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Caché RAM Wesxapp</span>
              </div>
              <div className="font-mono font-bold text-[#00ff66] tabular-nums">
                {telemetry ? `${telemetry.ramEntriesCount} bloques · ${formatBytesCompact(telemetry.ramEstimatedBytes)}` : 'Leyendo...'}
              </div>
              <div className="text-[11px] text-neutral-500 font-mono">
                Última sync: {telemetry?.lastRamSyncAt || '—'}
              </div>
            </div>

            <div className="rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 space-y-1">
              <div className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                <Cookie className="w-3.5 h-3.5 text-amber-300" />
                <span>Cookies en navegador / SO</span>
              </div>
              <div className="font-mono font-bold text-amber-200 tabular-nums">
                {telemetry
                  ? `${telemetry.deviceCookiesCount} cookie(s) · ${formatBytesCompact(telemetry.deviceCookiesBytes)}`
                  : 'Leyendo...'}
              </div>
              <div className="text-[11px] text-neutral-400 font-mono">
                Wesxapp: {telemetry?.wexCookieActive ? 'Activa en SO' : 'Sin cookie guardada'}
              </div>
            </div>

            <div className="rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 space-y-1 sm:col-span-2 lg:col-span-3">
              <div className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-sky-400" />
                <span>Separación de almacenamiento real: Wesxapp vs LDtel</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs pt-0.5">
                <span className="text-[#00ff66]">
                  Wesxapp (wex): {formatBytesCompact(telemetry?.wexStorageBytes)} ·{' '}
                  {callHistory.length} llamada(s)
                </span>
                <span className="text-sky-300">
                  LDtel (aparte): {formatBytesCompact(telemetry?.ldtelStorageBytes)}
                </span>
                {telemetry?.storageUsageBytes !== null && telemetry?.storageQuotaBytes !== null && (
                  <span className="text-neutral-400">
                    Navegador total: {formatBytesCompact(telemetry?.storageUsageBytes)} /{' '}
                    {formatBytesCompact(telemetry?.storageQuotaBytes)}
                  </span>
                )}
              </div>
              {telemetry?.wexCookieValuePreview && (
                <div className="mt-1.5 pt-1.5 border-t border-neutral-800/80 text-[11px] font-mono text-neutral-400 break-all">
                  Cookie <span className="text-amber-300">wex_calls_meta</span>:{' '}
                  {telemetry.wexCookieValuePreview}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleOptimizeRam}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Cpu className="w-4 h-4" />
              <span>Optimizar caché RAM</span>
            </button>

            <button
              type="button"
              onClick={handleSyncCookiesNow}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-amber-400/50 text-amber-200 font-mono font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Cookie className="w-4 h-4" />
              <span>Guardar cookie en dispositivo</span>
            </button>

            <button
              type="button"
              onClick={handleClearCookies}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-rose-950/60 border border-neutral-700 hover:border-rose-500/50 text-neutral-300 hover:text-rose-200 font-mono text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Borrar cookies Wesxapp</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-2 sm:px-4 pt-2 pb-4 space-y-3">
      {/* New Call / Dialer Bar for Wesxapp */}
      <div className="rounded-2xl border border-[#00ff66]/35 bg-black/70 backdrop-blur-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#00ff66]" />
              <span>Historial de llamadas de Wesxapp (wex)</span>
            </h3>
            <p className="text-[11px] text-neutral-400">
              Registro independiente de LDtel · Almacenado en caché RAM, historial local y cookies del dispositivo.
            </p>
          </div>

          {callHistory.length > 0 && (
            <button
              type="button"
              onClick={onClearCallHistory}
              className="min-h-[36px] px-3 py-1 rounded-lg bg-neutral-900 hover:bg-rose-950/60 border border-neutral-700 hover:border-rose-500/50 text-xs text-neutral-300 hover:text-rose-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Vaciar historial</span>
            </button>
          )}
        </div>

        {/* Start a real Wesxapp call from existing contact or phone number */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
          {contacts.length > 0 && (
            <select
              value={selectedContactId}
              onChange={(e) => setSelectedContactId(e.target.value)}
              aria-label="Seleccionar contacto de Wesxapp"
              className="sm:col-span-4 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:border-[#00ff66] focus:outline-none"
            >
              <option value="">Elegir contacto guardado…</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.phone ? `(${c.phone})` : ''}
                </option>
              ))}
            </select>
          )}

          {!selectedContactId && (
            <>
              <input
                type="text"
                value={dialName}
                onChange={(e) => setDialName(e.target.value)}
                placeholder="Nombre para llamar..."
                className={`${contacts.length > 0 ? 'sm:col-span-3' : 'sm:col-span-4'} px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:border-[#00ff66] focus:outline-none`}
              />
              <input
                type="tel"
                value={dialPhone}
                onChange={(e) => setDialPhone(e.target.value)}
                placeholder="Número (+52...)"
                className={`${contacts.length > 0 ? 'sm:col-span-2' : 'sm:col-span-4'} px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder-neutral-500 focus:border-[#00ff66] focus:outline-none font-mono`}
              />
            </>
          )}

          <div className={`${selectedContactId ? 'sm:col-span-8' : contacts.length > 0 ? 'sm:col-span-3' : 'sm:col-span-4'} flex items-center gap-2`}>
            <button
              type="button"
              disabled={!selectedContactId && !dialName.trim() && !dialPhone.trim()}
              onClick={() => handleLaunchCustomCall(false)}
              className="flex-1 min-h-[38px] px-3 py-2 rounded-xl bg-[#00ff66] hover:bg-emerald-400 disabled:opacity-45 text-black font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Voz</span>
            </button>
            <button
              type="button"
              disabled={!selectedContactId && !dialName.trim() && !dialPhone.trim()}
              onClick={() => handleLaunchCustomCall(true)}
              className="flex-1 min-h-[38px] px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 disabled:opacity-45 border border-emerald-500/50 text-[#00ff66] font-mono font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video</span>
            </button>
          </div>
        </div>
      </div>

      {/* Empty State vs Real Call Records */}
      {callHistory.length === 0 ? (
        <div className="my-4 rounded-2xl border border-dashed border-emerald-500/35 bg-black/60 backdrop-blur-xl p-7 text-center space-y-2.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-950/80 border border-[#00ff66]/45 flex items-center justify-center text-[#00ff66] mx-auto">
            <Plus className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold font-mono text-white">
            Aún no hay llamadas registradas en Wesxapp
          </h4>
          <p className="text-xs text-neutral-300 max-w-md mx-auto leading-relaxed">
            Cuando realices una llamada de voz o videollamada desde un chat de Wesxapp o desde la barra superior, su duración, fecha y contacto se guardarán aquí (aparte de LDtel).
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {callHistory.map((item) => {
            const matchedContact = contacts.find((c) => c.id === item.contactId);
            const cleanTel = item.phone ? item.phone.replace(/[^0-9+]/g, '') : '';
            return (
              <div
                key={item.id}
                className="rounded-xl border border-emerald-500/20 bg-black/65 hover:bg-emerald-950/30 px-3.5 py-3 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                      item.isVideo
                        ? 'bg-emerald-950/80 border-emerald-400/50 text-[#00ff66]'
                        : 'bg-neutral-900 border-emerald-500/35 text-emerald-300'
                    }`}
                  >
                    {item.isVideo ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-white truncate flex items-center gap-1.5">
                      <span className="truncate">{item.contactName}</span>
                      {item.direction === 'incoming' ? (
                        <PhoneIncoming className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      ) : (
                        <PhoneOutgoing className="w-3.5 h-3.5 text-[#00ff66] shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-neutral-400 flex flex-wrap items-center gap-1.5">
                      <span>{item.isVideo ? 'Videollamada' : 'Voz'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-300 tabular-nums">
                        {formatCallDuration(item.durationSeconds)}
                      </span>
                      {item.phone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.phone}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(item.endedAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {cleanTel && (
                    <a
                      href={`tel:${cleanTel}`}
                      className="min-h-[36px] px-2 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-mono text-emerald-300 hidden sm:inline-flex items-center"
                      title="Marcar desde teléfono del dispositivo"
                    >
                      tel:
                    </a>
                  )}

                  {matchedContact && (
                    <button
                      type="button"
                      onClick={() => onOpenChatWithContact(matchedContact.id)}
                      className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer"
                      title="Abrir chat"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onStartCall(
                        matchedContact || {
                          id: item.contactId,
                          name: item.contactName,
                          phone: item.phone || undefined,
                          avatar: '',
                          status: 'offline',
                        },
                        item.isVideo
                      )
                    }
                    className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-emerald-950/70 text-[#00ff66] flex items-center justify-center cursor-pointer"
                    title="Volver a llamar en Wesxapp"
                  >
                    {item.isVideo ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteCallRecord(item.id)}
                    className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-rose-950/60 text-neutral-400 hover:text-rose-300 flex items-center justify-center cursor-pointer"
                    title="Eliminar del historial"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
