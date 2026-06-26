// ============================================
// useGame Hook — Real-time Gameplay State Machine
// ============================================

import { useEffect, useState, useCallback, useRef } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { useGameStore } from '../store/useGameStore';
import { useAuthStore } from '../store/useAuthStore';
import { gameDoc, playersCollection } from '../services/firebase/collections';
import { GameEngine } from '../engine/GameEngine';
import type { Game, Player, Card } from '../types/game';
import { isFirebaseConfigured, db } from '../services/firebase/config';
import { mockDb } from '../engine/MockDatabase';

export function useGame(gameId: string | undefined) {
  const { user } = useAuthStore();
  const {
    game,
    players,
    currentPhase,
    setGame,
    setPlayers,
    setPhase,
    setIsHost,
    setIsMyTurn,
    setCurrentPlayer,
    setMyPlayer,
    reset,
  } = useGameStore();

  const [activeCard, setActiveCard] = useState<Card | null>(null);

  // References to keep track of previous values for state transition triggers
  const prevDiceResultRef = useRef<string | null>(null);
  const prevCardIdRef = useRef<string | null>(null);
  const prevPlayerIdRef = useRef<string | null>(null);
  const diceTimerRef = useRef<number | null>(null);
  const cardTimerRef = useRef<number | null>(null);

  // Sync game and players
  useEffect(() => {
    if (!gameId) return;

    // --- Mock Mode ---
    if (!isFirebaseConfigured || !db) {
      const syncMock = () => {
        const mockGame = mockDb.getGame(gameId);
        if (!mockGame) return;
        const mockPlayers = mockDb.getPlayers(gameId);

        setGame(mockGame);
        setPlayers(mockPlayers);
        setIsHost(mockGame.hostId === user?.uid);
        const myP = mockPlayers.find((p) => p.userId === user?.uid || p.id === user?.uid) || null;
        setIsMyTurn(Boolean(myP && isSamePlayer(mockGame.currentPlayerId, myP)));

        const currP = mockPlayers.find((p) => isSamePlayer(mockGame.currentPlayerId, p)) || null;
        setCurrentPlayer(currP);

        setMyPlayer(myP);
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
        if (!snap.exists()) return;
        const gameData = { id: snap.id, ...snap.data() } as Game;
        setGame(gameData);
        setIsHost(gameData.hostId === user?.uid);
        setIsMyTurn(gameData.currentPlayerId === user?.uid);
      },
      (err) => {
        console.error('Error fetching game:', err);
      }
    );

    const unsubPlayers = onSnapshot(
      pCollRef,
      (snap) => {
        const playerList = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Player);
        playerList.sort((a, b) => a.turnOrder - b.turnOrder);
        setPlayers(playerList);

        const myP = playerList.find((p) => p.userId === user?.uid || p.id === user?.uid) || null;
        setMyPlayer(myP);
      },
      (err) => {
        console.error('Error fetching players:', err);
      }
    );

    return () => {
      unsubGame();
      unsubPlayers();
    };
  }, [gameId, user?.uid, setGame, setPlayers, setIsHost, setIsMyTurn, setCurrentPlayer, setMyPlayer]);

  // Sync active current player based on currentPlayerId
  useEffect(() => {
    if (game && players.length > 0) {
      const currP = players.find((p) => isSamePlayer(game.currentPlayerId, p)) || null;
      setCurrentPlayer(currP);
      const myP = players.find((p) => p.userId === user?.uid || p.id === user?.uid) || null;
      setIsMyTurn(Boolean(myP && isSamePlayer(game.currentPlayerId, myP)));
    }
  }, [game, players, user?.uid, setCurrentPlayer, setIsMyTurn]);

  // Fetch card data when game.currentCard changes
  useEffect(() => {
    if (!game?.currentCard) {
      setActiveCard(null);
      return;
    }

    let isSubscribed = true;

    const fetchCard = async () => {
      try {
        const cards = await GameEngine.getAllCards();
        const card = cards.find((c) => c.id === game.currentCard) || null;
        if (isSubscribed) {
          setActiveCard(card);
        }
      } catch (err) {
        console.error('Error loading card:', err);
      }
    };

    fetchCard();
    return () => {
      isSubscribed = false;
    };
  }, [game?.currentCard]);

  useEffect(() => {
    return () => {
      clearGameTimer(diceTimerRef);
      clearGameTimer(cardTimerRef);
    };
  }, []);

  // Reactive Phase State Machine
  useEffect(() => {
    if (!game) return;

    const prevDiceResult = prevDiceResultRef.current;
    const prevCardId = prevCardIdRef.current;
    const prevPlayerId = prevPlayerIdRef.current;

    const currentDiceResult = game.diceResult;
    const currentCardId = game.currentCard;
    const currentPlayerId = game.currentPlayerId;

    // Save current values to refs for the next run
    prevDiceResultRef.current = currentDiceResult;
    prevCardIdRef.current = currentCardId;
    prevPlayerIdRef.current = currentPlayerId;

    // Turn transition: Player changed and game resets dice/card
    if (currentPlayerId !== prevPlayerId && currentDiceResult === null && currentCardId === null) {
      clearGameTimer(diceTimerRef);
      clearGameTimer(cardTimerRef);
      setPhase('waiting-for-roll');
      return;
    }

    // Dice roll trigger: diceResult became non-null
    if (currentDiceResult !== null && prevDiceResult === null) {
      clearGameTimer(diceTimerRef);
      setPhase('rolling-dice');

      diceTimerRef.current = window.setTimeout(() => {
        setPhase('dice-result');
        diceTimerRef.current = null;
      }, 2100);
      return;
    }

    // Card draw trigger: currentCard became non-null
    if (currentCardId !== null && prevCardId === null) {
      // If we skipped the rolling animation or are in dice-result, start dealing card
      clearGameTimer(cardTimerRef);
      setPhase('dealing-card');

      cardTimerRef.current = window.setTimeout(() => {
        setPhase('showing-card');
        cardTimerRef.current = null;
      }, 1500);
      return;
    }

    // Catch up check (e.g. if page was reloaded mid-turn)
    if (currentDiceResult && !currentCardId && currentPhase === 'waiting-for-roll') {
      setPhase('dice-result');
    } else if (currentDiceResult && !currentCardId && currentPhase === 'rolling-dice' && !diceTimerRef.current) {
      diceTimerRef.current = window.setTimeout(() => {
        setPhase('dice-result');
        diceTimerRef.current = null;
      }, 300);
    } else if (currentCardId && (currentPhase === 'waiting-for-roll' || currentPhase === 'dice-result')) {
      setPhase('showing-card');
    }
  }, [game, setPhase, currentPhase]);

  // Actions
  const rollDice = useCallback(async () => {
    if (!gameId) return;
    try {
      await GameEngine.rollDice(gameId);
    } catch (err) {
      console.error(err);
    }
  }, [gameId]);

  const drawCard = useCallback(
    async (type: 'truth' | 'dare') => {
      if (!gameId) return;
      try {
        await GameEngine.drawCard(gameId, type);
      } catch (err) {
        console.error(err);
      }
    },
    [gameId]
  );

  const completeCard = useCallback(() => {
    setPhase('card-complete');
  }, [setPhase]);

  const nextTurn = useCallback(async () => {
    if (!gameId) return;
    try {
      setPhase('transitioning');
      await GameEngine.nextTurn(gameId);
    } catch (err) {
      console.error(err);
    }
  }, [gameId, setPhase]);

  const finishGame = useCallback(async () => {
    if (!gameId || !game) return;
    try {
      await GameEngine.closeRoom(gameId, game.hostId);
      reset();
    } catch (err) {
      console.error(err);
    }
  }, [gameId, game, reset]);

  return {
    game,
    players,
    currentPhase,
    activeCard,
    isMyTurn: Boolean(players.find((p) => (p.userId === user?.uid || p.id === user?.uid) && isSamePlayer(game?.currentPlayerId, p))),
    isHost: game?.hostId === user?.uid,
    rollDice,
    drawCard,
    completeCard,
    nextTurn,
    finishGame,
  };
}

function isSamePlayer(playerId: string | null | undefined, player: Player): boolean {
  return Boolean(playerId && (player.userId === playerId || player.id === playerId));
}

function clearGameTimer(timerRef: React.MutableRefObject<number | null>) {
  if (timerRef.current === null) return;
  window.clearTimeout(timerRef.current);
  timerRef.current = null;
}
