// ============================================
// Game Store — Zustand
// ============================================

import { create } from 'zustand';
import type { Game, Player, GamePhase } from '../types/game';

interface GameState {
  // Data
  game: Game | null;
  players: Player[];
  currentPhase: GamePhase;

  // Computed-like
  isHost: boolean;
  isMyTurn: boolean;
  currentPlayer: Player | null;
  myPlayer: Player | null;

  // Actions
  setGame: (game: Game | null) => void;
  setPlayers: (players: Player[]) => void;
  setPhase: (phase: GamePhase) => void;
  setIsHost: (isHost: boolean) => void;
  setIsMyTurn: (isMyTurn: boolean) => void;
  setCurrentPlayer: (player: Player | null) => void;
  setMyPlayer: (player: Player | null) => void;
  reset: () => void;
}

const initialState = {
  game: null,
  players: [],
  currentPhase: 'waiting-for-roll' as GamePhase,
  isHost: false,
  isMyTurn: false,
  currentPlayer: null,
  myPlayer: null,
};

export const useGameStore = create<GameState>((set) => ({
  ...initialState,

  setGame: (game) => set({ game }),
  setPlayers: (players) => set({ players }),
  setPhase: (phase) => set({ currentPhase: phase }),
  setIsHost: (isHost) => set({ isHost }),
  setIsMyTurn: (isMyTurn) => set({ isMyTurn }),
  setCurrentPlayer: (player) => set({ currentPlayer: player }),
  setMyPlayer: (player) => set({ myPlayer: player }),
  reset: () => set(initialState),
}));
