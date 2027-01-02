import React, { useState, useEffect, useRef } from 'react';
import {
  Instagram,
  Bell,
  Palette,
  ArrowLeft,
  PlusSquare,
  Info,
} from 'lucide-react';
import {
  ExternalChannelMessage,
  InstavipBgTheme,
  InstavipComment,
  InstavipDirectMessage,
  InstavipDirectThread,
  InstavipNotification,
  InstavipPost,
  InstavipProfile,
  InstavipStory,
  InstavipTab,
} from './types';
import {
  INSTAVIP_KEYS,
  buildExternalMessageUrl,
  deleteMediaBlob,
  getMediaBlob,
  putMediaBlob,
  saveInstavipInitials,
  saveJson,
} from './storage';
import { BackgroundLayer } from './BackgroundLayer';
import { BackgroundMenu } from './BackgroundMenu';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { StoriesBar } from './StoriesBar';
import { PostCard } from './PostCard';
import { CreateMode, CreatePostModal } from './CreatePostModal';
import { ReelsView } from './ReelsView';
import { ExploreView } from './ExploreView';
import { ProfileView } from './ProfileView';
import { MessagesView } from './MessagesView';
import { NotificationsDrawer } from './NotificationsDrawer';

interface InstavipAppProps {
  onBackToWesxapp: () => void;
  defaultAuthorName?: string;
  embedded?: boolean;
  initialTab?: InstavipTab;
  initialMessageSection?: 'external' | 'internal' | 'cube';
}

function nowStamp(): string {
  const d = new Date();
  return `${d.toLocaleDateString([], { day: '2-digit', month: 'short' })} · ${d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export const InstavipApp: React.FC<InstavipAppProps> = ({
  onBackToWesxapp,
  defaultAuthorName = '',
  embedded = false,
  initialTab = 'feed',
  initialMessageSection = 'external',
}) => {
  const initial = useRef(saveInstavipInitials()).current;

  const [activeTab, setActiveTab] = useState<InstavipTab>(initialTab);
  const [cubeCount, setCubeCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('wesxapp_cube_messages');
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((m: { id?: string }) => m?.id !== 'cube-1').length
        : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const syncCubeCount = () => {
      try {
        const raw = localStorage.getItem('wesxapp_cube_messages');
        if (!raw) {
          setCubeCount(0);
          return;
        }
        const parsed = JSON.parse(raw);
        setCubeCount(
          Array.isArray(parsed)
            ? parsed.filter((m: { id?: string }) => m?.id !== 'cube-1').length
            : 0
        );
      } catch {
        setCubeCount(0);
      }
    };
    window.addEventListener('wesxapp_cube_messages_updated', syncCubeCount);
    return () => window.removeEventListener('wesxapp_cube_messages_updated', syncCubeCount);
  }, []);
  const [bgTheme, setBgTheme] = useState<InstavipBgTheme>(initial.bgTheme);
  const [profile, setProfile] = useState<InstavipProfile>(() => ({
    ...initial.profile,
    name: initial.profile.name || defaultAuthorName,
  }));
  const [posts, setPosts] = useState<InstavipPost[]>(initial.posts);
  const [stories, setStories] = useState<InstavipStory[]>(initial.stories);
  const [comments, setComments] = useState<InstavipComment[]>(initial.comments);
  const [likedIds, setLikedIds] = useState<string[]>(initial.likedIds);
  const [savedIds, setSavedIds] = useState<string[]>(initial.savedIds);
  const [notifications, setNotifications] = useState<InstavipNotification[]>(initial.notifications);
  const [dmThreads, setDmThreads] = useState<InstavipDirectThread[]>(initial.dmThreads);
  const [dmMessages, setDmMessages] = useState<InstavipDirectMessage[]>(initial.dmMessages);
  const [externalMessages, setExternalMessages] = useState<ExternalChannelMessage[]>(
    initial.externalMessages
  );

  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const objectUrlsRef = useRef<Record<string, string>>({});

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createInitialMode, setCreateInitialMode] = useState<CreateMode>('post');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isBgMenuOpen, setIsBgMenuOpen] = useState(false);

  // Persist structured state in localStorage
  useEffect(() => saveJson(INSTAVIP_KEYS.bgTheme, bgTheme), [bgTheme]);
  useEffect(() => saveJson(INSTAVIP_KEYS.profile, profile), [profile]);
  useEffect(() => saveJson(INSTAVIP_KEYS.posts, posts), [posts]);
  useEffect(() => saveJson(INSTAVIP_KEYS.stories, stories), [stories]);
  useEffect(() => saveJson(INSTAVIP_KEYS.comments, comments), [comments]);
  useEffect(() => saveJson(INSTAVIP_KEYS.likedIds, likedIds), [likedIds]);
  useEffect(() => saveJson(INSTAVIP_KEYS.savedIds, savedIds), [savedIds]);
  useEffect(() => saveJson(INSTAVIP_KEYS.notifications, notifications), [notifications]);
  useEffect(() => saveJson(INSTAVIP_KEYS.dmThreads, dmThreads), [dmThreads]);
  useEffect(() => saveJson(INSTAVIP_KEYS.dmMessages, dmMessages), [dmMessages]);
  useEffect(() => saveJson(INSTAVIP_KEYS.externalMessages, externalMessages), [externalMessages]);

  // Hydrate real media blobs from IndexedDB so images & videos survive reloads
  useEffect(() => {
    let active = true;
    const neededIds = new Set<string>();
    if (profile.avatarMediaId) neededIds.add(profile.avatarMediaId);
    posts.forEach((p) => neededIds.add(p.mediaId));
    stories.forEach((s) => neededIds.add(s.mediaId));

    const hydrate = async () => {
      const additions: Record<string, string> = {};
      for (const id of neededIds) {
        if (objectUrlsRef.current[id]) continue;
        const blob = await getMediaBlob(id);
        if (blob && active) {
          const url = URL.createObjectURL(blob);
          objectUrlsRef.current[id] = url;
          additions[id] = url;
        }
      }
      if (active && Object.keys(additions).length > 0) {
        setMediaUrls((prev) => ({ ...prev, ...additions }));
      }
    };
    hydrate();
    return () => {
      active = false;
    };
  }, [profile.avatarMediaId, posts, stories]);

  useEffect(() => {
    return () => {
      Object.values(objectUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const pushNotification = (action: InstavipNotification['action'], text: string) => {
    const n: InstavipNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      text,
      timestamp: nowStamp(),
      read: false,
    };
    setNotifications((prev) => [n, ...prev].slice(0, 60));
  };

  const handleCreateMedia = async (payload: {
    mode: CreateMode;
    blob: Blob;
    mediaType: 'image' | 'video';
    caption: string;
    location: string;
    tags: string[];
  }) => {
    const mediaId = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    await putMediaBlob(mediaId, payload.blob);
    const url = URL.createObjectURL(payload.blob);
    objectUrlsRef.current[mediaId] = url;
    setMediaUrls((prev) => ({ ...prev, [mediaId]: url }));

    const authorName = profile.name || 'Tu cuenta';
    const authorHandle = profile.username || 'usuario';

    if (payload.mode === 'story') {
      const story: InstavipStory = {
        id: `story-${Date.now()}`,
        mediaId,
        mediaType: payload.mediaType,
        caption: payload.caption,
        authorName,
        authorHandle,
        createdAt: nowStamp(),
      };
      setStories((prev) => [story, ...prev]);
      pushNotification('story', `Publicaste una nueva historia${payload.caption ? `: "${payload.caption}"` : ''}.`);
    } else {
      const post: InstavipPost = {
        id: `post-${Date.now()}`,
        kind: payload.mode === 'reel' ? 'reel' : 'post',
        mediaId,
        mediaType: payload.mediaType,
        caption: payload.caption,
        location: payload.location || undefined,
        tags: payload.tags,
        authorName,
        authorHandle,
        createdAt: nowStamp(),
        likes: 0,
        shares: 0,
      };
      setPosts((prev) => [post, ...prev]);
      pushNotification(
        post.kind,
        `Publicaste un nuevo ${post.kind === 'reel' ? 'reel' : 'post'} en Instavip.`
      );
      if (post.kind === 'reel') setActiveTab('reels');
      else setActiveTab('feed');
    }
  };

  const handleToggleLike = (postId: string) => {
    const already = likedIds.includes(postId);
    setLikedIds((prev) => (already ? prev.filter((id) => id !== postId) : [...prev, postId]));
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, likes: Math.max(0, p.likes + (already ? -1 : 1)) } : p
      )
    );
    if (!already) {
      pushNotification('like', 'Te gustó una publicación en Instavip.');
    }
  };

  const handleToggleSave = (postId: string) => {
    const already = savedIds.includes(postId);
    setSavedIds((prev) => (already ? prev.filter((id) => id !== postId) : [...prev, postId]));
    if (!already) {
      pushNotification('save', 'Guardaste una publicación en tu perfil.');
    }
  };

  const handleAddComment = (postId: string, text: string) => {
    const comment: InstavipComment = {
      id: `cmt-${Date.now()}`,
      postId,
      author: profile.name || 'Tú',
      text,
      createdAt: nowStamp(),
    };
    setComments((prev) => [...prev, comment]);
    pushNotification('comment', `Comentaste: "${text}"`);
  };

  const handleDeletePost = (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setComments((prev) => prev.filter((c) => c.postId !== postId));
    setSavedIds((prev) => prev.filter((id) => id !== postId));
    setLikedIds((prev) => prev.filter((id) => id !== postId));
    if (target) {
      deleteMediaBlob(target.mediaId);
    }
  };

  const handleDeleteStory = (storyId: string) => {
    const target = stories.find((s) => s.id === storyId);
    setStories((prev) => prev.filter((s) => s.id !== storyId));
    if (target) {
      deleteMediaBlob(target.mediaId);
    }
  };

  const handleSendExternalMessage = (payload: {
    channel: 'whatsapp' | 'telegram';
    contactName: string;
    recipient: string;
    text: string;
  }): ExternalChannelMessage => {
    const msg: ExternalChannelMessage = {
      id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      channel: payload.channel,
      contactName: payload.contactName,
      recipient: payload.recipient,
      text: payload.text,
      timestamp: nowStamp(),
      status: 'guardado',
      externalUrl: buildExternalMessageUrl(payload.channel, payload.recipient, payload.text),
    };
    setExternalMessages((prev) => [msg, ...prev]);
    pushNotification(
      'message',
      `Mensaje guardado para ${msg.contactName} (${msg.channel === 'whatsapp' ? 'WhatsApp' : 'Telegram'}).`
    );
    return msg;
  };

  const handleShareRecorded = (
    post: InstavipPost,
    channel: 'whatsapp' | 'telegram' | 'copy',
    recipient?: string,
    contactName?: string,
    text?: string
  ) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, shares: p.shares + 1 } : p))
    );
    if ((channel === 'whatsapp' || channel === 'telegram') && text) {
      handleSendExternalMessage({
        channel,
        contactName: contactName || (channel === 'whatsapp' ? 'WhatsApp' : 'Telegram'),
        recipient: recipient || (channel === 'whatsapp' ? '' : ''),
        text,
      });
    } else {
      pushNotification('share', 'Copiaste el texto de una publicación para compartir.');
    }
  };

  const handleUploadAvatar = async (blob: Blob) => {
    const mediaId = `avatar-${Date.now()}`;
    await putMediaBlob(mediaId, blob);
    const url = URL.createObjectURL(blob);
    objectUrlsRef.current[mediaId] = url;
    setMediaUrls((prev) => ({ ...prev, [mediaId]: url }));
    setProfile((prev) => ({ ...prev, avatarMediaId: mediaId }));
    pushNotification('profile', 'Actualizaste tu foto de perfil en Instavip.');
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const feedPosts = posts.filter((p) => p.kind === 'post');
  const reels = posts.filter((p) => p.kind === 'reel');
  const avatarUrl = profile.avatarMediaId ? mediaUrls[profile.avatarMediaId] : undefined;

  return (
    <div
      className={
        embedded
          ? 'relative w-full flex-1 min-h-[calc(100vh-145px)] md:h-[calc(100vh-145px)] rounded-2xl border border-pink-500/35 bg-neutral-950 text-white flex flex-col md:flex-row overflow-hidden font-sans shadow-2xl'
          : 'fixed inset-0 z-50 bg-neutral-950 text-white flex overflow-hidden font-sans'
      }
    >
      <BackgroundLayer theme={bgTheme} embedded={embedded} />

      {/* Desktop Sidebar */}
      <Sidebar
        activeTab={activeTab}
        unreadNotifications={unreadNotifications}
        messageCount={externalMessages.length + dmMessages.length + cubeCount}
        embedded={embedded}
        onSelectTab={setActiveTab}
        onOpenCreate={() => {
          setCreateInitialMode('post');
          setIsCreateOpen(true);
        }}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenBackgrounds={() => setIsBgMenuOpen(true)}
        onBackToApp={onBackToWesxapp}
      />

      {/* Main Content Area */}
      <div
        className={`relative z-10 flex-1 flex flex-col min-w-0 h-full overflow-y-auto ${
          embedded ? 'pb-4 md:pb-8' : 'pb-20 md:pb-8'
        }`}
      >
        {/* Top Bar (compact on mobile, helpful everywhere) */}
        <header className="sticky top-0 z-20 px-4 py-3 bg-black/55 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToWesxapp}
              className="md:hidden p-2 rounded-xl bg-white/10 border border-[#00ff66]/45 text-[#00ff66] cursor-pointer"
              aria-label={embedded ? 'Ir a Chats' : 'Volver a wexigram'}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 md:hidden">
              <Instagram className="w-5 h-5 text-pink-400" />
              <span className="text-sm font-black bg-gradient-to-r from-emerald-300 via-pink-300 to-amber-300 bg-clip-text text-transparent">
                wexigram
              </span>
            </div>
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-neutral-300">
              <Info className="w-3.5 h-3.5 text-emerald-300" />
              <span>wexigram · Guardado local real en este dispositivo</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsBgMenuOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-mono text-amber-200 flex items-center gap-1.5 cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fondos</span>
            </button>
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(true)}
              className="relative p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white cursor-pointer"
              aria-label="Notificaciones"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500 text-[9px] font-bold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Active View Body */}
        <div className="w-full max-w-2xl mx-auto px-3 sm:px-5 pt-4 space-y-5 flex-1">
          {activeTab === 'feed' && (
            <>
              <StoriesBar
                stories={stories}
                mediaUrls={mediaUrls}
                avatarUrl={avatarUrl}
                onAddStory={() => {
                  setCreateInitialMode('story');
                  setIsCreateOpen(true);
                }}
                onDeleteStory={handleDeleteStory}
              />

              {feedPosts.length === 0 ? (
                <div className="rounded-3xl border border-white/15 bg-black/50 backdrop-blur-xl p-10 text-center space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-pink-500/20 to-violet-500/20 border border-pink-400/40 flex items-center justify-center mx-auto">
                    <Instagram className="w-8 h-8 text-pink-300" />
                  </div>
                  <h2 className="text-base font-extrabold text-white">
                    Aún no tienes publicaciones
                  </h2>
                  <p className="text-xs text-neutral-300 max-w-sm mx-auto leading-relaxed">
                    Crea tu primera foto o video con tu cámara o galería. Todo se guarda de forma real en este dispositivo y sigue aquí al recargar.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateInitialMode('post');
                      setIsCreateOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 text-white font-extrabold text-xs font-mono inline-flex items-center gap-2 cursor-pointer shadow-[0_0_18px_rgba(236,72,153,0.35)]"
                  >
                    <PlusSquare className="w-4 h-4" />
                    <span>Crear publicación</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {feedPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      mediaUrl={mediaUrls[post.mediaId]}
                      avatarUrl={avatarUrl}
                      liked={likedIds.includes(post.id)}
                      saved={savedIds.includes(post.id)}
                      comments={comments.filter((c) => c.postId === post.id)}
                      onToggleLike={handleToggleLike}
                      onToggleSave={handleToggleSave}
                      onAddComment={handleAddComment}
                      onDeletePost={handleDeletePost}
                      onShareRecorded={handleShareRecorded}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'explore' && (
            <ExploreView
              posts={posts}
              externalMessages={externalMessages}
              mediaUrls={mediaUrls}
              onOpenCreate={() => {
                setCreateInitialMode('post');
                setIsCreateOpen(true);
              }}
              onOpenMessages={() => setActiveTab('messages')}
            />
          )}

          {activeTab === 'reels' && (
            <ReelsView
              reels={reels}
              mediaUrls={mediaUrls}
              likedIds={likedIds}
              savedIds={savedIds}
              onToggleLike={handleToggleLike}
              onToggleSave={handleToggleSave}
              onDelete={handleDeletePost}
              onCreateReel={() => {
                setCreateInitialMode('reel');
                setIsCreateOpen(true);
              }}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesView
              dmThreads={dmThreads}
              dmMessages={dmMessages}
              externalMessages={externalMessages}
              initialSection={initialMessageSection}
              defaultSenderName={profile.name || defaultAuthorName || 'Tú'}
              onCubeCountChange={setCubeCount}
              onCreateDmThread={(name, handle) => {
                const id = `dm-${Date.now()}`;
                setDmThreads((prev) => [{ id, name, handle, updatedAt: nowStamp() }, ...prev]);
                return id;
              }}
              onSendDmMessage={(threadId, text) => {
                const msg: InstavipDirectMessage = {
                  id: `dmm-${Date.now()}`,
                  threadId,
                  sender: 'me',
                  text,
                  timestamp: nowStamp(),
                  status: 'guardado',
                };
                setDmMessages((prev) => [...prev, msg]);
                pushNotification('message', 'Guardaste un mensaje directo en Instavip.');
              }}
              onDeleteDmThread={(threadId) => {
                setDmThreads((prev) => prev.filter((t) => t.id !== threadId));
                setDmMessages((prev) => prev.filter((m) => m.threadId !== threadId));
              }}
              onSendExternalMessage={handleSendExternalMessage}
              onMarkExternalOpened={(id) => {
                setExternalMessages((prev) =>
                  prev.map((m) => (m.id === id ? { ...m, status: 'enlace_abierto' } : m))
                );
              }}
              onDeleteExternalMessage={(id) => {
                setExternalMessages((prev) => prev.filter((m) => m.id !== id));
              }}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              profile={profile}
              avatarUrl={avatarUrl}
              posts={posts}
              savedIds={savedIds}
              storiesCount={stories.length}
              mediaUrls={mediaUrls}
              onSaveProfile={(next) => {
                setProfile(next);
                pushNotification('profile', 'Guardaste los cambios de tu perfil.');
              }}
              onUploadAvatar={handleUploadAvatar}
              onOpenCreate={() => {
                setCreateInitialMode('post');
                setIsCreateOpen(true);
              }}
            />
          )}
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileNav
        activeTab={activeTab}
        embedded={embedded}
        onSelectTab={setActiveTab}
        onOpenCreate={() => {
          setCreateInitialMode('post');
          setIsCreateOpen(true);
        }}
      />

      {/* Modals & Drawers */}
      <CreatePostModal
        isOpen={isCreateOpen}
        initialMode={createInitialMode}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateMedia}
      />

      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        notifications={notifications}
        onClose={() => setIsNotificationsOpen(false)}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onClearAll={() => setNotifications([])}
      />

      <BackgroundMenu
        isOpen={isBgMenuOpen}
        activeTheme={bgTheme}
        onSelectTheme={(next) => {
          setBgTheme(next);
          pushNotification('theme', 'Cambiaste el fondo de wexigram.');
        }}
        onClose={() => setIsBgMenuOpen(false)}
      />
    </div>
  );
};
