import React from 'react';
import {
  Home,
  Compass,
  Film,
  PlusSquare,
  MessageCircle,
  Bell,
  User,
  Palette,
  ArrowLeft,
  Instagram,
} from 'lucide-react';
import { InstavipTab } from './types';

interface SidebarProps {
  activeTab: InstavipTab;
  unreadNotifications: number;
  messageCount: number;
  embedded?: boolean;
  onSelectTab: (tab: InstavipTab) => void;
  onOpenCreate: () => void;
  onOpenNotifications: () => void;
  onOpenBackgrounds: () => void;
  onBackToApp: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  unreadNotifications,
  messageCount,
  embedded = false,
  onSelectTab,
  onOpenCreate,
  onOpenNotifications,
  onOpenBackgrounds,
  onBackToApp,
}) => {
  const navItems: Array<{
    id: InstavipTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'feed', label: 'Feed', icon: Home },
    { id: 'explore', label: 'Explorar', icon: Compass },
    { id: 'reels', label: 'Reels', icon: Film },
    { id: 'messages', label: 'Mensajes', icon: MessageCircle, badge: messageCount },
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col w-60 shrink-0 ${
        embedded ? 'h-full' : 'h-screen sticky top-0'
      } border-r border-white/15 bg-black/55 backdrop-blur-xl px-4 py-5 justify-between z-20`}
    >
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 via-pink-500 to-violet-600 flex items-center justify-center shadow-[0_0_16px_rgba(236,72,153,0.45)]">
            <Instagram className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black tracking-tight bg-gradient-to-r from-emerald-300 via-pink-300 to-amber-300 bg-clip-text text-transparent">
              wexigram
            </div>
            <div className="text-[10px] font-mono text-emerald-300/80 truncate">
              wex · Feed · Reels
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-pink-500/30 via-purple-500/30 to-orange-500/25 text-white border border-pink-400/50 shadow-[0_0_16px_rgba(236,72,153,0.25)]'
                    : 'text-neutral-300 hover:bg-white/10 hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${active ? 'text-pink-300' : ''}`} />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-sky-500/25 border border-sky-400/50 text-[10px] font-mono text-sky-200">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenCreate}
            className="w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-sm font-bold text-white bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 hover:brightness-110 transition-all cursor-pointer shadow-[0_0_18px_rgba(236,72,153,0.35)] mt-2"
          >
            <PlusSquare className="w-5 h-5" />
            <span>Crear publicación</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-sm font-medium text-neutral-300 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Bell className="w-5 h-5" />
              <span>Notificaciones</span>
            </span>
            {unreadNotifications > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-pink-500 text-white text-[10px] font-mono font-bold">
                {unreadNotifications}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBackgrounds}
            className="w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-sm font-medium text-neutral-300 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
          >
            <Palette className="w-5 h-5 text-amber-300" />
            <span>Fondos</span>
          </button>
        </nav>
      </div>

      {/* Return to Chats inside Wexigram */}
      <div className="pt-4 border-t border-white/15 space-y-2">
        <button
          type="button"
          onClick={onBackToApp}
          className="w-full px-3.5 py-2.5 rounded-2xl bg-neutral-900/80 hover:bg-neutral-800 border border-[#00ff66]/45 text-[#00ff66] text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{embedded ? 'Ir a Chats' : 'Volver a wexigram'}</span>
        </button>
      </div>
    </aside>
  );
};
