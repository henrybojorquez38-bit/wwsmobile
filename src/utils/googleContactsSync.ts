import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const CONTACTS_SCOPES = ['https://www.googleapis.com/auth/contacts.readonly'] as const;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of CONTACTS_SCOPES) {
  provider.addScope(scope);
}

// Keep OAuth access token and synced contacts strictly in memory (never in localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;
let cachedSyncedContacts: SyncedGoogleContact[] = [];
const contactsListeners = new Set<(contacts: SyncedGoogleContact[]) => void>();

export interface SyncedGoogleContact {
  resourceName: string;
  name: string;
  phone: string;
  email?: string;
  photoUrl?: string;
}

function notifyContactsListeners(contacts: SyncedGoogleContact[]) {
  cachedSyncedContacts = contacts;
  for (const listener of contactsListeners) {
    try {
      listener(contacts);
    } catch {}
  }
}

export function getCachedSyncedContacts(): SyncedGoogleContact[] {
  return cachedSyncedContacts;
}

export function subscribeSyncedContacts(
  listener: (contacts: SyncedGoogleContact[]) => void
): () => void {
  contactsListeners.add(listener);
  return () => {
    contactsListeners.delete(listener);
  };
}

export function initGoogleContactsAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthSignedOut?: () => void
) {
  return onAuthStateChanged(auth, (user) => {
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!isSigningIn) {
      if (!user) {
        cachedAccessToken = null;
        notifyContactsListeners([]);
      }
      onAuthSignedOut?.();
    }
  });
}

export async function signInAndGetContactsToken(): Promise<{
  user: User;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('No se recibió el token de acceso de Google Contacts.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getCachedContactsToken(): string | null {
  return cachedAccessToken;
}

export async function signOutGoogleContacts(): Promise<void> {
  cachedAccessToken = null;
  notifyContactsListeners([]);
  await auth.signOut();
}

export async function fetchSyncedGoogleContacts(
  accessToken: string
): Promise<SyncedGoogleContact[]> {
  const collected: SyncedGoogleContact[] = [];
  let nextPageToken: string | undefined;
  let pagesFetched = 0;

  do {
    const params = new URLSearchParams({
      personFields: 'names,phoneNumbers,photos,emailAddresses',
      pageSize: '200',
    });
    if (nextPageToken) params.set('pageToken', nextPageToken);

    const res = await fetch(
      `https://people.googleapis.com/v1/people/me/connections?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (res.status === 401) {
      cachedAccessToken = null;
      throw new Error('TOKEN_EXPIRED');
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const msg = errBody?.error?.message || `Error HTTP ${res.status} al sincronizar contactos`;
      throw new Error(msg);
    }

    const data = (await res.json()) as {
      connections?: Array<{
        resourceName?: string;
        names?: Array<{ displayName?: string }>;
        phoneNumbers?: Array<{ value?: string; canonicalForm?: string }>;
        photos?: Array<{ url?: string; default?: boolean }>;
        emailAddresses?: Array<{ value?: string }>;
      }>;
      nextPageToken?: string;
    };

    for (const person of data.connections || []) {
      const primaryPhone =
        person.phoneNumbers?.[0]?.value || person.phoneNumbers?.[0]?.canonicalForm || '';
      const primaryEmail = person.emailAddresses?.[0]?.value || '';
      const displayName =
        person.names?.[0]?.displayName || primaryPhone || primaryEmail || '';
      const nonDefaultPhoto = person.photos?.find((p) => !p.default)?.url || person.photos?.[0]?.url;

      if (!displayName && !primaryPhone) continue;

      collected.push({
        resourceName: person.resourceName || `gcontact-${collected.length}`,
        name: displayName || 'Contacto',
        phone: primaryPhone,
        email: primaryEmail || undefined,
        photoUrl: nonDefaultPhoto || undefined,
      });
    }

    nextPageToken = data.nextPageToken;
    pagesFetched += 1;
  } while (nextPageToken && pagesFetched < 3);

  notifyContactsListeners(collected);
  return collected;
}
