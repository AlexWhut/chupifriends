// ============================================
// Firestore Collection References
// ============================================

import { collection, doc, type Firestore } from 'firebase/firestore';
import { db } from './config';

function getDb(): Firestore {
  if (!db) {
    throw new Error('Firebase no esta configurado.');
  }
  return db;
}

// --- Top-level collections ---
export const gamesCollection = () => collection(getDb(), 'games');
export const cardsCollection = () => collection(getDb(), 'cards');
export const usersCollection = () => collection(getDb(), 'users');
export const adminsCollection = () => collection(getDb(), 'admins');

// --- Document references ---
export const gameDoc = (gameId: string) => doc(getDb(), 'games', gameId);
export const cardDoc = (cardId: string) => doc(getDb(), 'cards', cardId);
export const userDoc = (userId: string) => doc(getDb(), 'users', userId);

// --- Sub-collections ---
export const playersCollection = (gameId: string) =>
  collection(getDb(), 'games', gameId, 'players');

export const playerDoc = (gameId: string, playerId: string) =>
  doc(getDb(), 'games', gameId, 'players', playerId);
