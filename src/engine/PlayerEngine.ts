// ============================================
// PlayerEngine — Player Management
// ============================================

import {
  updateDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase/config';
import {
  playersCollection,
  playerDoc,
  gameDoc,
} from '../services/firebase/collections';
import type { Player, PlayerStatus } from '../types/game';
import { mockDb } from './MockDatabase';

export const PlayerEngine = {
  /**
   * Retrieves all players in a room
   */
  async getPlayers(gameId: string): Promise<Player[]> {
    if (!isFirebaseConfigured || !db) {
      return mockDb.getPlayers(gameId);
    }

    const ref = playersCollection(gameId);
    const snap = await getDocs(ref);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Player);
  },

  /**
   * Updates a player's status (e.g. connected, disconnected, spectator)
   */
  async updatePlayerStatus(
    gameId: string,
    playerId: string,
    status: PlayerStatus
  ): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      mockDb.updatePlayer(gameId, playerId, { status });
      return;
    }

    const ref = playerDoc(gameId, playerId);
    await updateDoc(ref, { status });

    // Update game modified timestamp
    const gRef = gameDoc(gameId);
    await updateDoc(gRef, { updatedAt: serverTimestamp() });
  },

  /**
   * Updates player score
   */
  async incrementScore(
    gameId: string,
    playerId: string,
    amount: number
  ): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      const players = mockDb.getPlayers(gameId);
      const player = players.find((p) => p.id === playerId);
      if (player) {
        mockDb.updatePlayer(gameId, playerId, { score: player.score + amount });
      }
      return;
    }

    // Firestore implementation
    const ref = playerDoc(gameId, playerId);
    // In React 19 / Firebase v11, we can fetch the document and increment, or use increment(amount)
    // Let's do a simple read-and-write since it's simple and reliable
    const { getDoc } = await import('firebase/firestore');
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const currentScore = snap.data().score || 0;
      await updateDoc(ref, { score: currentScore + amount });
    }
  },

  /**
   * Removes a player from the game
   */
  async removePlayer(gameId: string, playerId: string): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      mockDb.removePlayer(gameId, playerId);
      return;
    }

    const ref = playerDoc(gameId, playerId);
    await deleteDoc(ref);
  },
};
