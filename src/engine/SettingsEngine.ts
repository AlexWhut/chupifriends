// ============================================
// SettingsEngine — Room Settings Management
// ============================================

import { updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase/config';
import { gameDoc } from '../services/firebase/collections';
import { DEFAULT_SETTINGS } from '../types/game';
import type { GameSettings } from '../types/game';
import { mockDb } from './MockDatabase';
import { normalizeGameSettings } from '../utils/settingsRules';

export const SettingsEngine = {
  /**
   * Returns default settings
   */
  getDefaultSettings(): GameSettings {
    return { ...DEFAULT_SETTINGS };
  },

  /**
   * Updates game settings in the database
   */
  async updateSettings(
    gameId: string,
    settings: Partial<GameSettings>
  ): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      const game = mockDb.getGame(gameId);
      if (game) {
        mockDb.updateGame(gameId, {
          settings: normalizeGameSettings(game.settings, settings),
        });
      }
      return;
    }

    const gRef = gameDoc(gameId);
    // In Firebase update a nested map can be written as settings.field, or as the full object
    // For safety, we update nested fields or read first. Let's do a merge-like update:
    const { getDoc } = await import('firebase/firestore');
    const snap = await getDoc(gRef);
    if (snap.exists()) {
      const currentSettings = {
        ...DEFAULT_SETTINGS,
        ...(snap.data().settings || {}),
      };
      await updateDoc(gRef, {
        settings: normalizeGameSettings(currentSettings, settings),
        updatedAt: serverTimestamp(),
      });
    }
  },
};
