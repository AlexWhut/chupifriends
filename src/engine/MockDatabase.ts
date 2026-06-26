// ============================================
// MockDatabase — Cross-Tab Local Mock Database
// ============================================

import type { Game, Player, Card } from '../types/game';
import { buildSeedCards } from '../data/cardDeck.js';

interface DatabaseState {
  games: Record<string, Game>;
  players: Record<string, Record<string, Player>>;
  cards: Card[];
}

const STORAGE_KEY = 'chupifriends_mock_db';
const CHANNEL_NAME = 'chupifriends_mock_channel';
const DEFAULT_MOCK_CARDS: Card[] = buildSeedCards() as Card[];

class MockDatabase {
  private state: DatabaseState = {
    games: {},
    players: {},
    cards: DEFAULT_MOCK_CARDS,
  };

  private channel: BroadcastChannel | null = null;
  private listeners: Set<() => void> = new Set();

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        this.state = JSON.parse(saved);
        if (!this.state.cards?.length || this.state.cards[0]?.id?.startsWith('mock-card-')) {
          this.state.cards = DEFAULT_MOCK_CARDS;
        }
      } catch {
        // use default
      }
    }

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (event) => {
        if (event.data && event.data.type === 'SYNC') {
          this.state = event.data.state;
          this.notify();
        }
      };
    }
  }

  private saveAndBroadcast() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    if (this.channel) {
      this.channel.postMessage({ type: 'SYNC', state: this.state });
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  subscribe(callback: () => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  createGame(code: string, game: Game) {
    this.state.games[code] = { ...game, id: code };
    this.state.players[code] = {};
    this.saveAndBroadcast();
  }

  getGame(code: string): Game | null {
    return this.state.games[code] || null;
  }

  updateGame(code: string, updates: Partial<Game>) {
    if (this.state.games[code]) {
      this.state.games[code] = {
        ...this.state.games[code],
        ...updates,
      } as Game;
      this.saveAndBroadcast();
    }
  }

  addPlayer(code: string, player: Player) {
    if (!this.state.players[code]) {
      this.state.players[code] = {};
    }
    this.state.players[code][player.id] = player;
    this.saveAndBroadcast();
  }

  removePlayer(code: string, playerId: string) {
    if (this.state.players[code]) {
      delete this.state.players[code][playerId];
      if (Object.keys(this.state.players[code]).length === 0) {
        delete this.state.games[code];
        delete this.state.players[code];
      }
      this.saveAndBroadcast();
    }
  }

  updatePlayer(code: string, playerId: string, updates: Partial<Player>) {
    if (this.state.players[code] && this.state.players[code][playerId]) {
      this.state.players[code][playerId] = {
        ...this.state.players[code][playerId],
        ...updates,
      };
      this.saveAndBroadcast();
    }
  }

  getPlayers(code: string): Player[] {
    const playersMap = this.state.players[code];
    if (!playersMap) return [];
    return Object.values(playersMap).sort((a, b) => a.turnOrder - b.turnOrder);
  }

  getCards(): Card[] {
    return this.state.cards;
  }

  setCards(cards: Card[]) {
    this.state.cards = cards;
    this.saveAndBroadcast();
  }
}

export const mockDb = new MockDatabase();
