// ============================================
// DiceEngine — Dice Rolling Logic
// ============================================

import { updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase/config';
import { gameDoc } from '../services/firebase/collections';
import type { DiceResult } from '../types/game';
import { randomBool } from '../utils/random';
import { mockDb } from './MockDatabase';

export const DiceEngine = {
  /**
   * Randomly decides between 'truth' and 'dare' (50/50 split)
   */
  roll(): DiceResult {
    return randomBool() ? 'truth' : 'dare';
  },

  /**
   * Rolls the dice and updates the result in the database
   */
  async rollDice(gameId: string): Promise<DiceResult> {
    const result = this.roll();

    if (!isFirebaseConfigured || !db) {
      mockDb.updateGame(gameId, {
        diceResult: result,
      });
      return result;
    }

    const gRef = gameDoc(gameId);
    await updateDoc(gRef, {
      diceResult: result,
      updatedAt: serverTimestamp(),
    });

    return result;
  },
};
