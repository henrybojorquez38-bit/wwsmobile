import React, { useEffect, useState } from 'react';
import { RefreshCw, LogOut, Check, AlertTriangle, Users } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  fetchSyncedGoogleContacts,
  getCachedContactsToken,
  initGoogleContactsAuth,
  signInAndGetContactsToken,
  signOutGoogleContacts,
  SyncedGoogleContact,
} from '../../utils/googleContactsSync';

interface GoogleContactsSyncControlProps {
  compact?: boolean;
  syncedCount?: number;
  onContactsSynced: (contacts: SyncedGoogleContact[], userEmail?: string | null) => void;
  onSignedOut?: () => void;
}

export const GoogleContactsSyncControl: React.FC<GoogleContactsSyncControlProps> = ({
  compact = false,
  syncedCount = 0,
  onContactsSynced,
  onSignedOut,
}) => {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => getCachedContactsToken());
  const [isSyncing, setIsSyncing] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [hasSyncedOnce, setHasSyncedOnce] = useState(false);

  const runContactsFetch = async (accessToken: string, email?: string | null) => {
    setIsSyncing(true);
    setAuthNotice(null);
    try {
      const list = await fetchSyncedGoogleContacts(accessToken);
      setHasSyncedOnce(true);
      onContactsSynced(list, email);
    } catch (err: any) {
      if (err?.message === 'TOKEN_EXPIRED') {
        setToken(null);
        setNeedsAuth(true);
        setAuthNotice('Tu sesión de Google expiró. Vuelve a iniciar sesión para actualizar contactos.');
      } else {
        setAuthNotice(err?.message || 'No se pudieron leer los contactos de Google.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const existingToken = getCachedContactsToken();
    const unsub = initGoogleContactsAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );

    if (existingToken) {
      setToken(existingToken);
      setNeedsAuth(false);
      setIsCheckingAuth(false);
    }

    return unsub;
  }, []);

  const handleGoogleSignIn = async () => {
    setIsSyncing(true);
    setAuthNotice(null);
    try {
      const res = await signInAndGetContactsToken();
      setUser(res.user);
      setToken(res.accessToken);
      setNeedsAuth(false);
      await runContactsFetch(res.accessToken, res.user.email);
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthNotice('Se cerró la ventana de acceso. Intenta de nuevo para sincronizar tus contactos.');
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice('El navegador bloqueó la ventana emergente. Permite ventanas emergentes e intenta de nuevo.');
      } else {
        setAuthNotice(
          'No se pudo completar el inicio con Google. Permite ventanas emergentes e intenta de nuevo.'
        );
      }
      setIsSyncing(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogleContacts();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setHasSyncedOnce(false);
    setAuthNotice(null);
    onSignedOut?.();
  };

  if (isCheckingAuth) {
    return (
      <div className="h-10 rounded-xl bg-neutral-900/70 border border-neutral-800 animate-pulse" />
    );
  }

  return (
    <div className="space-y-2">
      {needsAuth || !token ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void handleGoogleSignIn()}
            className={`${
              compact ? 'w-full' : ''
            } inline-flex items-center justify-center gap-2.5 px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 font-medium text-xs shadow-sm transition-all cursor-pointer disabled:opacity-60`}
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            <span>
              {isSyncing ? 'Sincronizando contactos...' : 'Sign in with Google · Sincronizar dispositivo'}
            </span>
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-950/55 border border-[#00ff66]/40 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Users className="w-4 h-4 text-[#00ff66] shrink-0" />
            <div className="min-w-0">
              <div className="font-mono font-bold text-[#00ff66] truncate flex items-center gap-1">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {hasSyncedOnce || syncedCount > 0
                    ? `${syncedCount} contacto(s) del dispositivo sincronizados`
                    : 'Cuenta conectada para contactos'}
                </span>
              </div>
              {user?.email && (
                <div className="text-[10px] font-mono text-neutral-300 truncate">{user.email}</div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={isSyncing}
              onClick={() => void runContactsFetch(token, user?.email)}
              className="px-2.5 py-1.5 rounded-lg bg-[#00ff66] hover:bg-emerald-400 text-black font-mono font-bold text-[11px] flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Leyendo...' : 'Sincronizar'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white cursor-pointer"
              title="Desconectar Google Contacts"
              aria-label="Desconectar Google Contacts"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {isSyncing && (
        <div className="space-y-1.5">
          <div className="h-8 rounded-xl bg-neutral-900/80 animate-pulse" />
          <div className="h-8 rounded-xl bg-neutral-900/60 animate-pulse" />
        </div>
      )}

      {authNotice && (
        <div className="p-2 rounded-xl bg-amber-950/60 border border-amber-400/40 text-[11px] text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
          <span>{authNotice}</span>
        </div>
      )}
    </div>
  );
};
