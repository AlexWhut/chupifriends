// ============================================
// Generate Unique Room Code
// ============================================

import { doc, getDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase/config';

/**
 * Generates a random 6-digit numeric string
 */
export function generateRandomCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Generates a unique 6-digit room code by checking Firestore
 */
export async function generateUniqueRoomCode(): Promise<string> {
  let code = generateRandomCode();
  
  if (!isFirebaseConfigured || !db) {
    return code; // Fallback for local mock
  }

  for (let attempts = 0; attempts < 10; attempts++) {
    const gameSnapshot = await getDoc(doc(db, 'games', code));
    if (!gameSnapshot.exists()) {
      return code;
    }

    code = generateRandomCode();
  }

  throw new Error('No se pudo generar un codigo de sala unico. Intentalo de nuevo.');
}
