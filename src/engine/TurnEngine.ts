// ============================================
// TurnEngine — Turn and Phase Flow Management
// ============================================

import { doc, updateDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase/config';
import { gameDoc, playersCollection } from '../services/firebase/collections';
import type { Game, Player } from '../types/game';
import { shuffleArray } from '../utils/shuffleArray';
import { mockDb } from './MockDatabase';

export const TurnEngine = {
  /**
   * Starts the game by shuffling players, setting turnOrder, and setting status to 'playing'
   */
  async startGame(gameId: string): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      const players = mockDb.getPlayers(gameId);
      if (players.length < 2) {
        throw new Error('Se necesitan al menos 2 jugadores para empezar');
      }

      const shuffled = shuffleArray(players);
      shuffled.forEach((p, idx) => {
        mockDb.updatePlayer(gameId, p.id, { turnOrder: idx, status: 'playing' });
      });

      mockDb.updateGame(gameId, {
        status: 'playing',
        currentTurn: 0,
        currentPlayerId: shuffled[0].userId,
        diceResult: null,
        currentCard: null,
      });
      return;
    }

    const gRef = gameDoc(gameId);
    const pRef = playersCollection(gameId);

    // Fetch players
    const { getDocs } = await import('firebase/firestore');
    const playersSnap = await getDocs(pRef);
    const players = playersSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Player);

    if (players.length < 2) {
      throw new Error('Se necesitan al menos 2 jugadores para empezar');
    }

    const shuffled = shuffleArray(players);
    const batch = writeBatch(db);

    shuffled.forEach((player, index) => {
      const pDocRef = doc(pRef, player.id);
      batch.update(pDocRef, {
        turnOrder: index,
        status: 'playing',
      });
    });

    batch.update(gRef, {
      status: 'playing',
      currentTurn: 0,
      currentPlayerId: shuffled[0].userId,
      diceResult: null,
      currentCard: null,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  },

  /**
   * Advances the game to the next turn, rotating players
   */
  async nextTurn(gameId: string): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      const game = mockDb.getGame(gameId);
      if (!game) return;

      const players = mockDb.getPlayers(gameId);
      if (players.length === 0) return;

      const nextTurnIndex = game.currentTurn + 1;
      const nextPlayer = players[nextTurnIndex % players.length];

      mockDb.updateGame(gameId, {
        currentTurn: nextTurnIndex,
        currentPlayerId: nextPlayer.userId,
        diceResult: null,
        currentCard: null,
      });
      return;
    }

    const gRef = gameDoc(gameId);
    const pRef = playersCollection(gameId);

    const { getDocs, getDoc } = await import('firebase/firestore');
    const gameSnap = await getDoc(gRef);
    if (!gameSnap.exists()) return;

    const game = gameSnap.data() as Game;
    const playersSnap = await getDocs(pRef);
    const players = playersSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as Player)
      .sort((a, b) => a.turnOrder - b.turnOrder);

    if (players.length === 0) return;

    const nextTurnIndex = game.currentTurn + 1;
    const nextPlayer = players[nextTurnIndex % players.length];

    await updateDoc(gRef, {
      currentTurn: nextTurnIndex,
      currentPlayerId: nextPlayer.userId,
      diceResult: null,
      currentCard: null,
      updatedAt: serverTimestamp(),
    });
  },
};
