// ============================================
// useLobby Hook — Room Lobby State and Actions
// ============================================

import { useEffect, useState, useCallback } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { useGameStore } from '../store/useGameStore';
import { useAuthStore } from '../store/useAuthStore';
import { gameDoc, playersCollection } from '../services/firebase/collections';
import { GameEngine } from '../engine/GameEngine';
import type { Game, Player, GameSettings } from '../types/game';
import { isFirebaseConfigured, db } from '../services/firebase/config';
import { mockDb } from '../engine/MockDatabase';

export function useLobby(gameId: string | undefined) {
  const { user } = useAuthStore();
  const {
    game,
    players,
    setGame,
    setPlayers,
    setIsHost,
    setMyPlayer,
    reset,
  } = useGameStore();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    reset();
  }, [gameId, reset]);

  // Sync lobby data
  useEffect(() => {
    if (!gameId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    let gameLoaded = false;
    let playersLoaded = false;

    const updateLoading = () => {
      setIsLoading(!(gameLoaded && playersLoaded));
    };

    // --- Local Mock Mode ---
    if (!isFirebaseConfigured || !db) {
      const syncMock = () => {
        const mockGame = mockDb.getGame(gameId);
        if (!mockGame) {
          setError('La sala no existe o ha finalizado.');
          setIsLoading(false);
          return;
        }
        const mockPlayers = mockDb.getPlayers(gameId);
        
        setGame(mockGame);
        setPlayers(mockPlayers);
        
        const host = mockGame.hostId === user?.uid;
        setIsHost(host);
        
        const myP = mockPlayers.find((p) => p.userId === user?.uid) || null;
        setMyPlayer(myP);
        
        gameLoaded = true;
        playersLoaded = true;
        updateLoading();
      };

      syncMock();
      const unsubscribe = mockDb.subscribe(syncMock);
      return () => {
        unsubscribe();
      };
    }

    // --- Firebase Mode ---
    const gDocRef = gameDoc(gameId);
    const pCollRef = playersCollection(gameId);

    const unsubGame = onSnapshot(
      gDocRef,
      (snap) => {
        if (!snap.exists()) {
          setError('La sala no existe o ha finalizado.');
          setIsLoading(false);
          return;
        }
        const gameData = { id: snap.id, ...snap.data() } as Game;
        setGame(gameData);
        setIsHost(gameData.hostId === user?.uid);
        gameLoaded = true;
        updateLoading();
      },
      (err) => {
        console.error('Error fetching game:', err);
        setError('Error al conectar con la sala');
        setIsLoading(false);
      }
    );

    const unsubPlayers = onSnapshot(
      pCollRef,
      (snap) => {
        const playerList = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Player);
        // Sort by joined timestamp (or keep order)
        playerList.sort((a, b) => (a.joinedAt?.toMillis() || 0) - (b.joinedAt?.toMillis() || 0));
        setPlayers(playerList);

        const myP = playerList.find((p) => p.userId === user?.uid) || null;
        setMyPlayer(myP);
        playersLoaded = true;
        updateLoading();
      },
      (err) => {
        console.error('Error fetching players:', err);
      }
    );

    return () => {
      unsubGame();
      unsubPlayers();
    };
  }, [gameId, user?.uid, setGame, setPlayers, setIsHost, setMyPlayer]);

  // Actions
  const startGame = useCallback(async () => {
    if (!gameId) return;
    try {
      await GameEngine.startGame(gameId);
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  }, [gameId]);

  const updateSettings = useCallback(
    async (settings: Partial<GameSettings>) => {
      if (!gameId) return;
      try {
        await GameEngine.updateSettings(gameId, settings);
      } catch (err) {
        console.error(err);
      }
    },
    [gameId]
  );

  const leaveLobby = useCallback(async () => {
    if (!gameId || !user?.uid) return;
    try {
      await GameEngine.leaveRoom(gameId, user.uid);
      reset();
    } catch (err) {
      console.error(err);
    }
  }, [gameId, user?.uid, reset]);

  const kickPlayer = useCallback(
    async (playerId: string) => {
      if (!gameId || !user?.uid || game?.hostId !== user.uid || playerId === user.uid) return;
      try {
        await GameEngine.leaveRoom(gameId, playerId);
      } catch (err) {
        console.error(err);
        throw err;
      }
    },
    [game?.hostId, gameId, user?.uid]
  );

  return {
    game,
    players,
    isLoading,
    error,
    isHost: game?.hostId === user?.uid,
    startGame,
    updateSettings,
    leaveLobby,
    kickPlayer,
  };
}
