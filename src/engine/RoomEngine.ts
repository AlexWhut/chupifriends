// ============================================
// RoomEngine - Game Room Management
// ============================================

import {
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
  runTransaction,
  Timestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase/config';
import {
  gamesCollection,
  playersCollection,
  playerDoc,
  gameDoc,
} from '../services/firebase/collections';
import { generateUniqueRoomCode } from '../utils/generateCode';
import { DEFAULT_SETTINGS } from '../types/game';
import type { Game, GameSettings, Player } from '../types/game';
import { mockDb } from './MockDatabase';
import { normalizeGameSettings } from '../utils/settingsRules';

export const RoomEngine = {
  async createRoom(
    hostId: string,
    settings?: Partial<GameSettings>,
    hostName = 'Anfitrion',
    password?: string | null
  ): Promise<string> {
    const code = await generateUniqueRoomCode();
    const roomPassword = password?.trim() || null;
    const gameSettings: GameSettings = normalizeGameSettings(DEFAULT_SETTINGS, settings);

    const newGame: Omit<Game, 'id'> = {
      code,
      password: roomPassword,
      hostId,
      status: 'waiting',
      currentTurn: 0,
      currentCard: null,
      currentPlayerId: null,
      diceResult: null,
      settings: gameSettings,
      usedCardIds: [],
      createdAt: isFirebaseConfigured ? (serverTimestamp() as unknown as Timestamp) : Timestamp.now(),
      updatedAt: isFirebaseConfigured ? (serverTimestamp() as unknown as Timestamp) : Timestamp.now(),
    };

    if (!isFirebaseConfigured || !db) {
      mockDb.createGame(code, newGame as Game);
      await this.joinRoom(code, hostId, hostName, '👑', roomPassword);
      return code;
    }

    const docRef = doc(gamesCollection(), code);
    await setDoc(docRef, newGame);
    await this.joinRoom(code, hostId, hostName, '👑', roomPassword);

    return code;
  },

  async joinRoom(
    code: string,
    userId: string,
    name: string,
    avatar: string,
    password?: string | null
  ): Promise<string> {
    if (!isFirebaseConfigured || !db) {
      const game = mockDb.getGame(code);
      if (!game) throw new Error('La partida no existe');
      if (game.status !== 'waiting') throw new Error('La partida ya ha comenzado');
      if (game.password && game.password !== password) {
        throw new Error('Contrasena incorrecta');
      }

      const players = mockDb.getPlayers(code);
      if (players.length >= game.settings.maxPlayers) {
        throw new Error('La sala esta llena');
      }

      const newPlayer: Player = {
        id: userId,
        gameId: code,
        userId,
        name,
        avatar,
        status: userId === game.hostId ? 'host' : 'connected',
        turnOrder: 0,
        score: 0,
        joinedAt: Timestamp.now(),
      };

      mockDb.addPlayer(code, newPlayer);
      return code;
    }

    const gameRef = doc(gamesCollection(), code);

    await runTransaction(db, async (transaction) => {
      const gameSnap = await transaction.get(gameRef);
      if (!gameSnap.exists()) {
        throw new Error('La partida no existe');
      }

      const gameData = gameSnap.data() as Game;
      if (gameData.status !== 'waiting' && gameData.status !== 'starting') {
        throw new Error('La partida ya ha comenzado');
      }

      if (gameData.password && gameData.password !== password) {
        throw new Error('Contrasena incorrecta');
      }

      const playersRef = playersCollection(code);
      const playersSnap = await getDocs(playersRef);
      if (playersSnap.size >= gameData.settings.maxPlayers) {
        throw new Error('La sala esta llena');
      }

      const pDocRef = doc(playersRef, userId);
      const newPlayer: Player = {
        id: userId,
        gameId: code,
        userId,
        name,
        avatar,
        status: userId === gameData.hostId ? 'host' : 'connected',
        turnOrder: 0,
        score: 0,
        joinedAt: Timestamp.now(),
      };

      transaction.set(pDocRef, newPlayer);
      transaction.update(gameRef, { updatedAt: serverTimestamp() });
    });

    return code;
  },

  async leaveRoom(gameId: string, playerId: string): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      mockDb.removePlayer(gameId, playerId);
      return;
    }

    const pRef = playerDoc(gameId, playerId);
    await deleteDoc(pRef);

    const gameRef = gameDoc(gameId);
    await updateDoc(gameRef, { updatedAt: serverTimestamp() });
  },

  async closeRoom(gameId: string, hostId: string): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      const game = mockDb.getGame(gameId);
      if (game && game.hostId === hostId) {
        mockDb.updateGame(gameId, { status: 'finished' });
      }
      return;
    }

    const gameRef = gameDoc(gameId);
    await updateDoc(gameRef, {
      status: 'finished',
      updatedAt: serverTimestamp(),
    });
  },
};
