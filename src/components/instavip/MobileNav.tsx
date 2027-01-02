import React from 'react';
import { Home, Compass, PlusSquare, Film, MessageCircle, User } from 'lucide-react';
import { InstavipTab } from './types';

interface MobileNavProps {
  activeTab: InstavipTab;
  embedded?: boolean;
  onSelectTab: (tab: InstavipTab) => void;
  onOpenCreate: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeTab,
  embedded = false,
  onSelectTab,
  onOpenCreate,
}) => {
  return (
    <nav
      className={`md:hidden ${
        embedded ? 'sticky bottom-0' : 'fixed bottom-0 inset-x-0'
      } z-30 bg-black/85 backdrop-blur-xl border-t border-white/15 px-2 py-2 flex items-center justify-around shrink-0`}
    >
      <button
        type="button"
        onClick={() => onSelectTab('feed')}
        className={`p-2 rounded-xl cursor-pointer ${
          activeTab === 'feed' ? 'text-pink-400 bg-white/10' : 'text-neutral-300'
        }`}
        aria-label="Feed"
      >
        <Home className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('explore')}
        className={`p-2 rounded-xl cursor-pointer ${
          activeTab === 'explore' ? 'text-pink-400 bg-white/10' : 'text-neutral-300'
        }`}
        aria-label="Explorar"
      >
        <Compass className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={onOpenCreate}
        className="p-2 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-violet-600 text-white shadow-[0_0_12px_rgba(236,72,153,0.45)] cursor-pointer"
        aria-label="Crear"
      >
        <PlusSquare className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('reels')}
        className={`p-2 rounded-xl cursor-pointer ${
          activeTab === 'reels' ? 'text-pink-400 bg-white/10' : 'text-neutral-300'
        }`}
        aria-label="Reels"
      >
        <Film className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('messages')}
        className={`p-2 rounded-xl cursor-pointer ${
          activeTab === 'messages' ? 'text-sky-300 bg-white/10' : 'text-neutral-300'
        }`}
        aria-label="Mensajes"
      >
        <MessageCircle className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('profile')}
        className={`p-2 rounded-xl cursor-pointer ${
          activeTab === 'profile' ? 'text-pink-400 bg-white/10' : 'text-neutral-300'
        }`}
        aria-label="Perfil"
      >
        <User className="w-5 h-5" />
      </button>
    </nav>
  );
};
