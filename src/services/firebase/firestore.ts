// ============================================
// Firestore Helper Utilities
// ============================================

import {
  query,
  where,
  getDocs,
  getDoc,
  onSnapshot,
  type DocumentData,
  type QueryConstraint,
  type DocumentReference,
  type CollectionReference,
  type Unsubscribe,
} from 'firebase/firestore';

/**
 * Fetch a single document by reference
 */
export async function fetchDocument<T>(
  ref: DocumentReference<DocumentData>
): Promise<T | null> {
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as T;
}

/**
 * Fetch multiple documents from a collection with optional constraints
 */
export async function fetchCollection<T>(
  ref: CollectionReference<DocumentData>,
  ...constraints: QueryConstraint[]
): Promise<T[]> {
  const q = constraints.length > 0 ? query(ref, ...constraints) : ref;
  const snap = await getDocs(q);
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as T);
}

/**
 * Listen to a document in real-time
 */
export function listenToDocument<T>(
  ref: DocumentReference<DocumentData>,
  callback: (data: T | null) => void
): Unsubscribe {
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) {
      callback(null);
      return;
    }
    callback({ id: snap.id, ...snap.data() } as T);
  });
}

/**
 * Listen to a collection in real-time
 */
export function listenToCollection<T>(
  ref: CollectionReference<DocumentData>,
  callback: (data: T[]) => void,
  ...constraints: QueryConstraint[]
): Unsubscribe {
  const q = constraints.length > 0 ? query(ref, ...constraints) : ref;
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as T);
    callback(items);
  });
}

/**
 * Check if a document exists
 */
export async function documentExists(
  ref: DocumentReference<DocumentData>
): Promise<boolean> {
  const snap = await getDoc(ref);
  return snap.exists();
}

/**
 * Find documents matching a field value
 */
export async function findByField<T>(
  collectionRef: CollectionReference<DocumentData>,
  field: string,
  value: unknown
): Promise<T[]> {
  return fetchCollection<T>(collectionRef, where(field, '==', value));
}
