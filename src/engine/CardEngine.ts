// ============================================
// CardEngine — Card Selection & Filtering
// ============================================

import {
  getDocs,
  updateDoc,
  serverTimestamp,
  arrayUnion,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase/config';
import { cardsCollection, gameDoc } from '../services/firebase/collections';
import type { Card, GameSettings, Game } from '../types/game';
import { mockDb } from './MockDatabase';

export const CardEngine = {
  /**
   * Filters cards based on game settings and type
   */
  filterCards(cards: Card[], settings: GameSettings, type: 'truth' | 'dare'): Card[] {
    return cards.filter((card) => {
      if (!card.enabled) return false;
      if (card.type !== type) return false;
      if (card.language !== settings.language) return false;
      if (card.level > settings.spicyLevel) return false;
      if (settings.streamMode && !card.streamSafe) return false;
      if (!settings.allowNudity && card.nudity) return false;
      if (!settings.allowAlcohol && card.alcohol) return false;
      if (!settings.allowPhone && card.phone) return false;
      if (!settings.allowScreenShare && card.screenShare) return false;
      return true;
    });
  },

  /**
   * Fetches all enabled cards from Firestore or MockDatabase
   */
  async getAllCards(): Promise<Card[]> {
    if (!isFirebaseConfigured || !db) {
      return mockDb.getCards();
    }

    const snap = await getDocs(cardsCollection());
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Card);
  },

  /**
   * Draws a card for the game, filtering by settings, and updating used cards
   */
  async drawCard(gameId: string, type: 'truth' | 'dare'): Promise<Card | null> {
    let game: Game | null = null;
    let cards: Card[] = [];

    if (!isFirebaseConfigured || !db) {
      game = mockDb.getGame(gameId);
      cards = mockDb.getCards();
    } else {
      const { getDoc } = await import('firebase/firestore');
      const gameSnap = await getDoc(gameDoc(gameId));
      if (gameSnap.exists()) {
        game = gameSnap.data() as Game;
      }
      const cardsSnap = await getDocs(cardsCollection());
      cards = cardsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Card);
    }

    if (!game) throw new Error('Partida no encontrada');

    const filtered = this.filterCards(cards, game.settings, type);
    if (filtered.length === 0) {
      throw new Error('No hay cartas disponibles con los filtros actuales');
    }

    // Find cards that haven't been used yet
    let available = filtered.filter((c) => !game!.usedCardIds.includes(c.id));

    // Reset used cards if all are exhausted
    if (available.length === 0) {
      available = filtered;
      if (!isFirebaseConfigured || !db) {
        mockDb.updateGame(gameId, { usedCardIds: [] });
      } else {
        await updateDoc(gameDoc(gameId), { usedCardIds: [] });
      }
    }

    // Pick random card
    const randomIndex = Math.floor(Math.random() * available.length);
    const chosenCard = available[randomIndex];

    // Save choice in Firestore/Mock
    if (!isFirebaseConfigured || !db) {
      const currentUsed = mockDb.getGame(gameId)?.usedCardIds || [];
      mockDb.updateGame(gameId, {
        currentCard: chosenCard.id,
        usedCardIds: [...currentUsed, chosenCard.id],
      });
    } else {
      await updateDoc(gameDoc(gameId), {
        currentCard: chosenCard.id,
        usedCardIds: arrayUnion(chosenCard.id),
        updatedAt: serverTimestamp(),
      });
    }

    return chosenCard;
  },
};
