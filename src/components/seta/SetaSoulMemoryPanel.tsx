import React, { useState } from 'react';
import { Brain, Heart, UserCheck, Plus, Trash2, CheckCircle2, Sparkles } from 'lucide-react';
import { IdentityConfig, MemoryEntry, SoulDirective } from '../../types';

interface SetaSoulMemoryPanelProps {
  soul: SoulDirective[];
  memory: MemoryEntry[];
  identity: IdentityConfig;
  aiHandle?: string;
  onAddMemory: (category: MemoryEntry['category'], content: string) => void;
  onDeleteMemory: (id: string) => void;
  onAddSoulDirective: (title: string, rule: string) => void;
  onDeleteSoulDirective: (id: string) => void;
  onUpdateIdentity: (identity: IdentityConfig) => void;
}

export const SetaSoulMemoryPanel: React.FC<SetaSoulMemoryPanelProps> = ({
  soul,
  memory,
  identity,
  aiHandle,
  onAddMemory,
  onDeleteMemory,
  onAddSoulDirective,
  onDeleteSoulDirective,
  onUpdateIdentity,
}) => {
  const [memCategory, setMemCategory] = useState<MemoryEntry['category']>('Facts');
  const [memContent, setMemContent] = useState('');
  const [soulTitle, setSoulTitle] = useState('');
  const [soulRule, setSoulRule] = useState('');
  const [soulChangedNotice, setSoulChangedNotice] = useState<string | null>(null);

  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memContent.trim()) return;
    onAddMemory(memCategory, memContent.trim());
    setMemContent('');
  };

  const handleCreateSoul = (e: React.FormEvent) => {
    e.preventDefault();
    if (!soulTitle.trim() || !soulRule.trim()) return;
    onAddSoulDirective(soulTitle.trim(), soulRule.trim());
    setSoulTitle('');
    setSoulRule('');
    setSoulChangedNotice('SOUL.md actualizado: Tu IA ahora opera bajo esta nueva regla de alma digital.');
    setTimeout(() => setSoulChangedNotice(null), 4000);
  };

  return (
    <div className="bg-neutral-950/85 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-neutral-200 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-emerald-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Memoria, Alma Digital e Identidad</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                SOUL + MEMORY
              </span>
            </h3>
            <p className="text-xs text-neutral-400">
              Conecta la personalidad profunda (SOUL.md), memoria a largo plazo (MEMORY.md) e identidad de{' '}
              <span className="text-emerald-300 font-mono">
                {aiHandle ? `${aiHandle}@wwsmobile.ai` : '§ETA ★'}
              </span>
            </p>
          </div>
        </div>
      </div>

      {soulChangedNotice && (
        <div className="p-3 rounded-xl bg-purple-950/50 border border-purple-400/50 text-xs text-purple-200 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-300 shrink-0" />
          <span>{soulChangedNotice}</span>
        </div>
      )}

      {/* Identity Card */}
      <div className="p-4 rounded-xl bg-neutral-900/70 border border-neutral-800 space-y-3">
        <div className="text-xs font-mono text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
          <UserCheck className="w-4 h-4" />
          <span>IDENTITY.md · Identidad Activa</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-neutral-400 mb-1">Nombre:</label>
            <input
              type="text"
              value={identity.name}
              onChange={(e) => onUpdateIdentity({ ...identity, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-neutral-400 mb-1">Carácter:</label>
            <input
              type="text"
              value={identity.character}
              onChange={(e) => onUpdateIdentity({ ...identity, character: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-neutral-400 mb-1">Estilo / Vibe:</label>
            <input
              type="text"
              value={identity.vibe}
              onChange={(e) => onUpdateIdentity({ ...identity, vibe: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MEMORY.md Column */}
        <div className="p-4 rounded-xl bg-neutral-900/70 border border-emerald-500/20 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Brain className="w-4 h-4" />
              <span>MEMORY.md ({memory.length} registros)</span>
            </div>
          </div>

          <form onSubmit={handleCreateMemory} className="space-y-2">
            <div className="flex gap-2">
              <select
                value={memCategory}
                onChange={(e) => setMemCategory(e.target.value as any)}
                className="px-2.5 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-xs text-emerald-300 font-mono focus:outline-none"
              >
                <option value="Facts">Facts</option>
                <option value="Preferences">Preferences</option>
                <option value="Commitments">Commitments</option>
              </select>
              <input
                type="text"
                value={memContent}
                onChange={(e) => setMemContent(e.target.value)}
                placeholder="Añadir dato o preferencia a la memoria..."
                className="flex-1 px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Guardar</span>
              </button>
            </div>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {memory.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 flex items-start justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-mono text-[10px] text-emerald-400 uppercase">
                    {item.category} · {item.updatedAt}
                  </span>
                  <p className="text-neutral-200 mt-0.5 leading-relaxed">{item.content}</p>
                </div>
                <button
                  onClick={() => onDeleteMemory(item.id)}
                  className="text-neutral-500 hover:text-rose-400 p-1 shrink-0 cursor-pointer"
                  title="Olvidar entrada"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* SOUL.md Column */}
        <div className="p-4 rounded-xl bg-neutral-900/70 border border-purple-500/20 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
              <Heart className="w-4 h-4" />
              <span>SOUL.md · Alma Digital ({soul.length})</span>
            </div>
          </div>

          <form onSubmit={handleCreateSoul} className="space-y-2">
            <input
              type="text"
              value={soulTitle}
              onChange={(e) => setSoulTitle(e.target.value)}
              placeholder="Principio (ej. Honestidad Radical)"
              className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-xs text-white focus:border-purple-400 focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={soulRule}
                onChange={(e) => setSoulRule(e.target.value)}
                placeholder="Directiva de comportamiento del alma digital..."
                className="flex-1 px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-xs text-white focus:border-purple-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Añadir</span>
              </button>
            </div>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {soul.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 flex items-start justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-purple-300">{s.title}</div>
                  <p className="text-neutral-300 mt-0.5 leading-relaxed">{s.rule}</p>
                </div>
                <button
                  onClick={() => {
                    onDeleteSoulDirective(s.id);
                    setSoulChangedNotice('SOUL.md modificado: se notificará al agente.');
                    setTimeout(() => setSoulChangedNotice(null), 3000);
                  }}
                  className="text-neutral-500 hover:text-rose-400 p-1 shrink-0 cursor-pointer"
                  title="Eliminar directiva"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
