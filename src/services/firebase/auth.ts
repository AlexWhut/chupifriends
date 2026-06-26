// ============================================
// Firebase Authentication Helpers
// ============================================

import {
  signInAnonymously as firebaseSignInAnonymously,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  updateProfile,
  type User,
  type Unsubscribe,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './config';

const googleProvider = new GoogleAuthProvider();
const MOCK_AUTH_KEY = 'chupifriends_mock_user';
const MOCK_AUTH_UID_KEY = 'chupifriends_mock_user_uid';
const mockAuthListeners = new Set<(user: User | null) => void>();

function cleanDisplayName(displayName: string | undefined, fallback: string): string {
  const cleaned = displayName?.trim().replace(/\s+/g, ' ');
  if (!cleaned) return fallback;
  return cleaned.slice(0, 24);
}

export function isGeneratedDisplayName(displayName: string | null | undefined): boolean {
  if (!displayName) return true;
  return /^Jugador_|^Invitado_/.test(displayName);
}

function createMockUser(provider: 'anonymous' | 'google', displayName?: string): User {
  const savedUid = localStorage.getItem(MOCK_AUTH_UID_KEY);
  const uid = savedUid || `mock_${crypto.randomUUID()}`;
  localStorage.setItem(MOCK_AUTH_UID_KEY, uid);
  const fallbackName = provider === 'anonymous' ? `Invitado_${uid.slice(-5)}` : 'Jugador Google';

  return {
    uid,
    displayName: cleanDisplayName(displayName, fallbackName),
    email: provider === 'google' ? 'mock@chupifriends.local' : null,
    isAnonymous: provider === 'anonymous',
    providerData: [],
  } as unknown as User;
}

function getMockUser(): User | null {
  const rawUser = localStorage.getItem(MOCK_AUTH_KEY);
  if (!rawUser) return null;
  return JSON.parse(rawUser) as User;
}

function setMockUser(user: User | null) {
  if (user) {
    localStorage.setItem(MOCK_AUTH_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(MOCK_AUTH_KEY);
  }
  mockAuthListeners.forEach((listener) => listener(user));
}

/**
 * Sign in anonymously - instant, no UI required.
 */
export async function signInAnonymously(displayName?: string): Promise<User> {
  if (!auth) {
    const user = createMockUser('anonymous', displayName);
    setMockUser(user);
    return user;
  }

  const credential = await firebaseSignInAnonymously(auth);
  const name = cleanDisplayName(displayName, `Invitado_${credential.user.uid.slice(0, 5)}`);
  await updateProfile(credential.user, { displayName: name });
  await upsertUserDocument(credential.user, name);
  return credential.user;
}

/**
 * Sign in with Google popup.
 */
export async function signInWithGoogle(): Promise<User> {
  if (!auth) {
    const user = createMockUser('google');
    setMockUser(user);
    return user;
  }

  const credential = await signInWithPopup(auth, googleProvider);
  await upsertUserDocument(credential.user);
  return credential.user;
}

export async function updateCurrentUserDisplayName(displayName: string): Promise<User | null> {
  const name = cleanDisplayName(displayName, 'Jugador');

  if (!auth) {
    const user = getMockUser();
    if (!user) return null;
    const updatedUser = { ...user, displayName: name } as User;
    setMockUser(updatedUser);
    return updatedUser;
  }

  if (!auth.currentUser) return null;

  await updateProfile(auth.currentUser, { displayName: name });
  await upsertUserDocument(auth.currentUser, name);
  return auth.currentUser;
}

/**
 * Sign out the current user.
 */
export async function signOut(): Promise<void> {
  if (!auth) {
    setMockUser(null);
    return;
  }

  await firebaseSignOut(auth);
}

/**
 * Listen for auth state changes.
 */
export function onAuthStateChanged(
  callback: (user: User | null) => void
): Unsubscribe {
  if (!auth) {
    callback(getMockUser());
    mockAuthListeners.add(callback);
    return () => {
      mockAuthListeners.delete(callback);
    };
  }

  return firebaseOnAuthStateChanged(
    auth,
    callback,
    (error) => {
      console.error('Firebase auth state listener failed:', error);
      callback(null);
    }
  );
}

/**
 * Get the current user, or null.
 */
export function getCurrentUser(): User | null {
  if (!auth) return getMockUser();
  return auth.currentUser;
}

/**
 * Whether Firebase is ready to use.
 */
export { isFirebaseConfigured };

/**
 * Create or update the user document in Firestore.
 */
async function upsertUserDocument(user: User, displayName?: string): Promise<void> {
  if (!db) return;
  const userRef = doc(db, 'users', user.uid);
  await setDoc(
    userRef,
    {
      id: user.uid,
      displayName: displayName || user.displayName || `Jugador_${user.uid.slice(0, 5)}`,
      email: user.email || null,
      provider: user.isAnonymous ? 'anonymous' : 'google',
      lastSeen: serverTimestamp(),
    },
    { merge: true }
  );
}
