// ============================================
// ChupiFriends — Core Game Types
// ============================================

import { Timestamp } from 'firebase/firestore';

// --- Enums & Literal Types ---

export type GameStatus = 'waiting' | 'starting' | 'playing' | 'paused' | 'finished';

export type PlayerStatus = 'connected' | 'disconnected' | 'spectator' | 'host' | 'playing';

export type CardType = 'truth' | 'dare';

export type DiceResult = 'truth' | 'dare' | null;

export type SpicyLevel = 1 | 2 | 3;

export type Language = 'es' | 'en' | 'pt';

export type AuthProvider = 'anonymous' | 'google';

// --- Game Settings ---

export interface GameSettings {
  streamMode: boolean;
  spicyLevel: SpicyLevel;
  allowNudity: boolean;
  allowAlcohol: boolean;
  allowPhone: boolean;
  allowScreenShare: boolean;
  allowPhysical: boolean;
  allowGroup: boolean;
  language: Language;
  customDeck: string | null;
  maxPlayers: number;
}

export const DEFAULT_SETTINGS: GameSettings = {
  streamMode: true,
  spicyLevel: 1,
  allowNudity: false,
  allowAlcohol: false,
  allowPhone: true,
  allowScreenShare: false,
  allowPhysical: true,
  allowGroup: true,
  language: 'es',
  customDeck: null,
  maxPlayers: 12,
};

// --- Game ---

export interface Game {
  id: string;
  code: string;
  password: string | null;
  hostId: string;
  status: GameStatus;
  currentTurn: number;
  currentCard: string | null;
  currentPlayerId: string | null;
  diceResult: DiceResult;
  settings: GameSettings;
  usedCardIds: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// --- Player ---

export interface Player {
  id: string;
  gameId: string;
  userId: string;
  name: string;
  avatar: string;
  status: PlayerStatus;
  turnOrder: number;
  score: number;
  joinedAt: Timestamp;
}

// --- Card ---

export interface Card {
  id: string;
  text: string;
  type: CardType;
  level: SpicyLevel;
  streamSafe: boolean;
  nudity: boolean;
  screenShare: boolean;
  phone: boolean;
  alcohol: boolean;
  physical: boolean;
  group: boolean;
  language: Language;
  enabled: boolean;
  tags: string[];
  createdAt: Timestamp;
}

// --- User ---

export interface AppUser {
  id: string;
  displayName: string;
  email: string | null;
  provider: AuthProvider;
  createdAt: Timestamp;
  lastSeen: Timestamp;
}

// --- Game Phases (UI state) ---

export type GamePhase =
  | 'waiting-for-roll'    // Esperando que el jugador tire el dado
  | 'rolling-dice'        // Animación del dado
  | 'dice-result'         // Mostrando resultado del dado
  | 'dealing-card'        // Animación de carta
  | 'showing-card'        // Mostrando carta
  | 'card-complete'       // Carta completada, esperando siguiente turno
  | 'transitioning';      // Transición entre turnos
