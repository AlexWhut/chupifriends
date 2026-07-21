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
import { normalizeGameSettings } from '../utils/settingsRules';

export const CardEngine = {
  /**
   * Filters cards based on game settings and type
   */
  filterCards(cards: Card[], settings: GameSettings, type: 'truth' | 'dare'): Card[] {
    const effectiveSettings = normalizeGameSettings(settings);

    const matchingCards = cards.filter((card) => {
      if (!card.enabled) return false;
      if (card.type !== type) return false;
      if (card.level > effectiveSettings.spicyLevel) return false;
      if (effectiveSettings.streamMode && !card.streamSafe) return false;
      if (effectiveSettings.streamMode && (card.nudity || card.phone || card.screenShare)) return false;
      if (!effectiveSettings.allowNudity && card.nudity) return false;
      if (!effectiveSettings.allowAlcohol && card.alcohol) return false;
      if (!effectiveSettings.allowPhone && card.phone) return false;
      if (!effectiveSettings.allowScreenShare && card.screenShare) return false;
      if (!effectiveSettings.allowPhysical && card.physical) return false;
      if (!effectiveSettings.allowGroup && isGroupCard(card)) return false;
      return true;
    });

    const localizedCards = matchingCards.filter((card) => card.language === effectiveSettings.language);
    if (localizedCards.length > 0) return localizedCards;

    return matchingCards.filter((card) => card.language === 'es');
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

function isGroupCard(card: Card): boolean {
  if (typeof card.group === 'boolean') return card.group;

  const tags = card.tags || [];
  if (
    tags.some((tag) =>
      [
        'grupo',
        'votacion',
        'superlativo',
        'quien-probable',
        'ranking',
        'coger-besar-casarse',
        'adivina-quien',
        'popularidad',
        'millonario',
        'policia',
        'mentiroso',
        'influencer',
        'reto-grupal',
      ].includes(tag)
    )
  ) {
    return true;
  }

  const text = card.text.toLowerCase();
  return [
    'todo el grupo',
    'todos ',
    'la sala',
    'el grupo',
    'todos votan',
    'todos responden',
    'todos hacen',
    'todos escriben',
    'beben los',
  ].some((needle) => text.includes(needle));
}
