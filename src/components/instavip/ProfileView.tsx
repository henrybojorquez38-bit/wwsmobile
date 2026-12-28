import React, { useState, useRef } from 'react';
import {
  Camera,
  Grid,
  Film,
  Bookmark,
  Pencil,
  Check,
  X,
  PlusSquare,
} from 'lucide-react';
import { InstavipPost, InstavipProfile } from './types';

interface ProfileViewProps {
  profile: InstavipProfile;
  avatarUrl?: string;
  posts: InstavipPost[];
  savedIds: string[];
  storiesCount: number;
  mediaUrls: Record<string, string>;
  onSaveProfile: (next: InstavipProfile) => void;
  onUploadAvatar: (blob: Blob) => Promise<void>;
  onOpenCreate: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  avatarUrl,
  posts,
  savedIds,
  storiesCount,
  mediaUrls,
  onSaveProfile,
  onUploadAvatar,
  onOpenCreate,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'posts' | 'reels' | 'saved'>('posts');
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [website, setWebsite] = useState(profile.website);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const regularPosts = posts.filter((p) => p.kind === 'post');
  const reels = posts.filter((p) => p.kind === 'reel');
  const savedPosts = posts.filter((p) => savedIds.includes(p.id));

  const visibleItems =
    activeSubTab === 'posts'
      ? regularPosts
      : activeSubTab === 'reels'
      ? reels
      : savedPosts;

  const handleSave = () => {
    onSaveProfile({
      ...profile,
      name: name.trim(),
      username: username.trim().replace(/^@+/, ''),
      bio: bio.trim(),
      website: website.trim(),
    });
    setEditing(false);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    await onUploadAvatar(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Profile header card */}
      <div className="rounded-3xl border border-white/15 bg-black/55 backdrop-blur-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="relative w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-amber-400 via-pink-500 to-violet-500 shrink-0 cursor-pointer group"
            title="Cambiar foto de perfil"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-neutral-950 flex items-center justify-center text-2xl font-black text-pink-200">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                (profile.name || 'I').slice(0, 1).toUpperCase()
              )}
            </div>
            <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow">
              <Camera className="w-4 h-4" />
            </span>
          </button>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />

          <div className="flex-1 text-center sm:text-left space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  {profile.name || 'Tu perfil de Instavip'}
                </h2>
                {profile.username && (
                  <p className="text-xs font-mono text-pink-300">@{profile.username}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setName(profile.name);
                  setUsername(profile.username);
                  setBio(profile.bio);
                  setWebsite(profile.website);
                  setEditing(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-xs font-mono text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Editar perfil</span>
              </button>
            </div>

            {/* Real computed counters only (zero fake followers) */}
            <div className="flex items-center justify-center sm:justify-start gap-5 text-xs font-mono">
              <div>
                <strong className="text-white text-sm">{posts.length}</strong>{' '}
                <span className="text-neutral-400">publicaciones</span>
              </div>
              <div>
                <strong className="text-white text-sm">{storiesCount}</strong>{' '}
                <span className="text-neutral-400">historias</span>
              </div>
              <div>
                <strong className="text-white text-sm">{savedIds.length}</strong>{' '}
                <span className="text-neutral-400">guardados</span>
              </div>
            </div>

            {profile.bio && (
              <p className="text-xs text-neutral-200 max-w-lg leading-relaxed">{profile.bio}</p>
            )}
            {profile.website && (
              <p className="text-xs font-mono text-sky-300 break-all">{profile.website}</p>
            )}
          </div>
        </div>

        {/* Inline Edit Profile Form */}
        {editing && (
          <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[11px] font-mono text-neutral-400">Nombre</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/20 text-white focus:outline-none focus:border-pink-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-mono text-neutral-400">Usuario (@)</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="tu_usuario"
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/20 font-mono text-white focus:outline-none focus:border-pink-400"
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[11px] font-mono text-neutral-400">Biografía</span>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Cuéntanos sobre ti..."
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/20 text-white focus:outline-none focus:border-pink-400"
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[11px] font-mono text-neutral-400">Sitio o enlace</span>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="t.me/tu_usuario o sitio web"
                className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/20 font-mono text-white focus:outline-none focus:border-pink-400"
              />
            </label>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-neutral-200 font-mono flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancelar</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-orange-500 text-white font-bold font-mono flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Guardar perfil</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sub Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/50 border border-white/15 text-xs font-mono">
        {[
          { id: 'posts', label: `Publicaciones (${regularPosts.length})`, icon: Grid },
          { id: 'reels', label: `Reels (${reels.length})`, icon: Film },
          { id: 'saved', label: `Guardados (${savedPosts.length})`, icon: Bookmark },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as 'posts' | 'reels' | 'saved')}
              className={`py-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'bg-white/15 text-white font-bold border border-pink-400/45'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-3xl border border-white/15 bg-black/45 p-10 text-center space-y-3">
          <p className="text-sm font-bold text-white">
            {activeSubTab === 'saved'
              ? 'Aún no has guardado publicaciones'
              : activeSubTab === 'reels'
              ? 'Aún no has creado reels'
              : 'Aún no tienes publicaciones'}
          </p>
          <button
            type="button"
            onClick={onOpenCreate}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 text-white font-bold text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PlusSquare className="w-4 h-4" />
            <span>Crear ahora</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {visibleItems.map((post) => {
            const url = mediaUrls[post.mediaId];
            return (
              <div
                key={post.id}
                className="aspect-square rounded-2xl overflow-hidden bg-black border border-white/15"
              >
                {url && post.mediaType === 'video' ? (
                  <video src={url} muted className="w-full h-full object-cover" />
                ) : url ? (
                  <img src={url} alt={post.caption} className="w-full h-full object-cover" />
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
