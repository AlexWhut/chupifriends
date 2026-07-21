// ============================================
// LobbyPage — Waiting Room
// ============================================

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { useLobby } from '../hooks/useLobby';
import { useAuth } from '../hooks/useAuth';
import { isGeneratedDisplayName } from '../services/firebase/auth';
import { GameEngine } from '../engine/GameEngine';
import { PlayerList } from '../components/lobby/PlayerList';
import { SettingsPanel } from '../components/lobby/SettingsPanel';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { useI18n } from '../i18n/i18n';

const EMOJIS = ['🍺', '🍹', '🍕', '🌶️', '🥑', '👾', '🦄', '🐱', '🐶', '🐼', '🦊', '🐨'];
const getRandomAvatar = () => EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

export function LobbyPage() {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { user, isLoading: isAuthLoading, loginAnonymous, updateDisplayName } = useAuth();
  const { game, players, isLoading, error, isHost, startGame, updateSettings, leaveLobby, kickPlayer } =
    useLobby(user?.uid ? gameId : undefined);
  const { t } = useI18n();

  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);
  const [isJoiningFromLink, setIsJoiningFromLink] = useState(false);
  const [joinFromLinkError, setJoinFromLinkError] = useState<string | null>(null);
  const [inviteName, setInviteName] = useState('');
  const [invitePassword, setInvitePassword] = useState('');
  const [needsInviteDetails, setNeedsInviteDetails] = useState(false);
  const [hasJoinedThisSession, setHasJoinedThisSession] = useState(false);
  const [isAwaitingJoinConfirmation, setIsAwaitingJoinConfirmation] = useState(false);
  const [isLeavingLobby, setIsLeavingLobby] = useState(false);

  useEffect(() => {
    setCopied(false);
    setStarting(false);
    setIsJoiningFromLink(false);
    setJoinFromLinkError(null);
    setInviteName('');
    setInvitePassword('');
    setNeedsInviteDetails(false);
    setHasJoinedThisSession(false);
    setIsAwaitingJoinConfirmation(false);
    setIsLeavingLobby(false);
  }, [gameId]);

  useEffect(() => {
    if (isAuthLoading || user?.uid || isJoiningFromLink) return;

    const signInForInvite = async () => {
      try {
        setJoinFromLinkError(null);
        setIsJoiningFromLink(true);
        await loginAnonymous();
      } catch (err: any) {
        console.error('Failed to create invite guest session:', err);
        setJoinFromLinkError(err?.message || 'No se pudo preparar la invitacion.');
      } finally {
        setIsJoiningFromLink(false);
      }
    };

    void signInForInvite();
  }, [isAuthLoading, isJoiningFromLink, loginAnonymous, user?.uid]);

  // Redirect to game page when status changes to 'playing' or 'starting'
  useEffect(() => {
    if (game?.status === 'playing' || game?.status === 'starting') {
      navigate(`/game/${gameId}`, { replace: true });
    } else if (game?.status === 'finished') {
      navigate('/?ended=1', { replace: true });
    }
  }, [game?.status, gameId, navigate]);

  useEffect(() => {
    if (!user?.uid || players.length === 0) return;
    if (players.some((player) => player.userId === user.uid)) {
      setHasJoinedThisSession(true);
      setIsAwaitingJoinConfirmation(false);
      setNeedsInviteDetails(false);
    }
  }, [players, user?.uid]);

  useEffect(() => {
    if (
      isLoading ||
      !gameId ||
      !game ||
      !user?.uid ||
      isJoiningFromLink ||
      isAwaitingJoinConfirmation ||
      isLeavingLobby
    ) {
      return;
    }
    if (players.some((player) => player.userId === user.uid)) return;
    if (hasJoinedThisSession) {
      navigate('/?left=kicked', { replace: true });
      return;
    }
    if (game.status !== 'waiting') {
      setJoinFromLinkError('La partida ya ha comenzado y no admite nuevos jugadores.');
      return;
    }

    if (game.password || isGeneratedDisplayName(user.displayName)) {
      setInviteName(isGeneratedDisplayName(user.displayName) ? '' : user.displayName || '');
      setNeedsInviteDetails(true);
      return;
    }

    const joinFromLink = async () => {
      try {
        setJoinFromLinkError(null);
        setIsJoiningFromLink(true);
        const displayName = user.displayName || `Jugador_${user.uid.slice(0, 5)}`;
        await GameEngine.joinRoom(gameId, user.uid, displayName, getRandomAvatar());
        setIsAwaitingJoinConfirmation(true);
      } catch (err: any) {
        console.error('Failed to join from invite link:', err);
        setJoinFromLinkError(err?.message || 'No se pudo unir a la sala.');
      } finally {
        setIsJoiningFromLink(false);
      }
    };

    void joinFromLink();
  }, [game, gameId, hasJoinedThisSession, isAwaitingJoinConfirmation, isJoiningFromLink, isLeavingLobby, isLoading, navigate, players, user?.displayName, user?.uid]);

  const handleJoinWithName = async () => {
    if (!gameId || !user?.uid) return;

    const requiresName = isGeneratedDisplayName(user.displayName);
    const displayName = requiresName
      ? inviteName.trim().replace(/\s+/g, ' ')
      : user.displayName || `Jugador_${user.uid.slice(0, 5)}`;

    if (requiresName && displayName.length < 2) {
      setJoinFromLinkError('Escribe un nombre para que tus amigos te reconozcan.');
      return;
    }
    if (game?.password && !invitePassword) {
      setJoinFromLinkError('Escribe la clave de la sala.');
      return;
    }

    try {
      setJoinFromLinkError(null);
      setIsJoiningFromLink(true);
      if (requiresName || user.displayName !== displayName) {
        await updateDisplayName(displayName);
      }
      await GameEngine.joinRoom(gameId, user.uid, displayName, getRandomAvatar(), invitePassword || null);
      setIsAwaitingJoinConfirmation(true);
      setNeedsInviteDetails(false);
    } catch (err: any) {
      console.error('Failed to join from invite link:', err);
      setJoinFromLinkError(err?.message || 'No se pudo unir a la sala.');
    } finally {
      setIsJoiningFromLink(false);
    }
  };

  const handleCopyCode = async () => {
    if (!gameId) return;
    try {
      await navigator.clipboard.writeText(gameId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const handleStartGame = async () => {
    if (!isHost || players.length < 2) return;
    try {
      setStarting(true);
      await startGame();
    } catch (err: any) {
      alert(err.message || 'Error al iniciar la partida');
    } finally {
      setStarting(false);
    }
  };

  const handleExit = async () => {
    try {
      setIsLeavingLobby(true);
      await leaveLobby();
    } finally {
      navigate('/', { replace: true });
    }
  };

  const handleKickPlayer = async (player: (typeof players)[number]) => {
    if (!isHost || player.userId === user?.uid) return;
    const confirmed = window.confirm(`¿Expulsar a ${player.name} de la sala?`);
    if (!confirmed) return;

    try {
      await kickPlayer(player.id);
    } catch (err: any) {
      alert(err?.message || 'No se pudo expulsar al jugador.');
    }
  };

  if (isAuthLoading || isLoading || isJoiningFromLink || isAwaitingJoinConfirmation) {
    return (
      <div className="flex items-center justify-center min-h-dvh">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-3 border-brand-500/30 border-t-brand-500 animate-spin" />
          <p className="text-surface-400 text-sm font-medium tracking-wide">
            {isJoiningFromLink ? 'Uniéndote a la sala...' : 'Cargando sala de espera...'}
          </p>
        </div>
      </div>
    );
  }

  if (needsInviteDetails && game) {
    const requiresName = isGeneratedDisplayName(user?.displayName);

    return (
      <div className="relative flex flex-col items-center justify-center min-h-dvh overflow-hidden px-4">
        <div className="absolute inset-0 gradient-mesh" />
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 glass rounded-2xl p-8 max-w-md w-full"
        >
          <h1 className="text-2xl font-display font-bold text-surface-50 mb-2">
            Entrar a la sala
          </h1>
          <p className="text-surface-400 text-sm mb-5">
            Vas a unirte a la sala {gameId}. Elige cómo te verán los demás.
          </p>
          {requiresName ? (
            <input
              type="text"
              maxLength={24}
              autoComplete="nickname"
              placeholder="Ej. Alex"
              value={inviteName}
              onChange={(event) => setInviteName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !game.password) {
                  void handleJoinWithName();
                }
              }}
              className="w-full bg-surface-800/60 border border-surface-700 rounded-xl px-4 py-3
                         text-surface-100 placeholder:text-surface-600
                         focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50
                         transition-all duration-200"
            />
          ) : (
            <div className="w-full bg-surface-800/60 border border-surface-700 rounded-xl px-4 py-3 text-surface-100">
              Entraras como <span className="font-semibold text-brand-300">{user?.displayName}</span>
            </div>
          )}
          {game.password && (
            <input
              type="password"
              maxLength={32}
              placeholder="Clave de la sala"
              value={invitePassword}
              onChange={(event) => setInvitePassword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  void handleJoinWithName();
                }
              }}
              className="w-full mt-3 bg-surface-800/60 border border-surface-700 rounded-xl px-4 py-3
                         text-surface-100 placeholder:text-surface-600
                         focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50
                         transition-all duration-200"
            />
          )}
          {joinFromLinkError && (
            <p className="text-dare-400 text-sm mt-3">{joinFromLinkError}</p>
          )}
          <button
            onClick={handleJoinWithName}
            className="w-full mt-5 py-3 rounded-xl font-semibold gradient-brand text-white shadow-lg cursor-pointer"
          >
            Entrar a la sala
          </button>
        </motion.div>
      </div>
    );
  }

  if (error || joinFromLinkError || !game) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-dvh overflow-hidden px-4">
        <div className="absolute inset-0 gradient-mesh" />
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 glass rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="text-dare-400 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-surface-50 mb-2">Ups, algo salió mal</h2>
          <p className="text-surface-400 text-sm mb-6">
            {error || joinFromLinkError || 'La sala no existe.'}
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 rounded-xl font-semibold gradient-brand text-white shadow-lg cursor-pointer"
          >
            Volver al inicio
          </button>
        </motion.div>
      </div>
    );
  }

  const canStart = players.length >= 2;

  return (
    <div className="relative min-h-dvh overflow-y-auto px-4 py-8 md:py-12">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh" />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col gap-6">
        {/* Lobby Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-surface-50 mb-1">
              {t('lobby.title')}
            </h1>
            <p className="text-surface-400 text-xs md:text-sm">
              {t('lobby.desc')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSelector
              value={isHost ? game.settings.language : undefined}
              onChange={isHost ? (language) => updateSettings({ language }) : undefined}
            />
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-3 bg-surface-900/60 border border-surface-700/60 hover:border-surface-600 rounded-xl px-5 py-3 cursor-pointer group transition-all"
            >
              <div className="flex flex-col items-start pr-3 border-r border-surface-800">
                <span className="text-[10px] text-surface-500 uppercase font-bold tracking-widest mb-0.5">
                  {t('lobby.roomCode')}
                </span>
                <span className="font-mono text-xl font-bold text-brand-400 tracking-wider">
                  {gameId}
                </span>
              </div>
              <div className="text-surface-400 group-hover:text-surface-200 text-sm transition-colors font-medium">
                {copied ? t('lobby.copied') : t('lobby.copy')}
              </div>
            </button>
          </div>
        </motion.div>

        {/* Lobby Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Players Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-5 glass rounded-2xl p-6"
          >
            <PlayerList
              players={players}
              hostId={game.hostId}
              currentUserId={user?.uid}
              canKick={isHost}
              onKickPlayer={handleKickPlayer}
            />
          </motion.div>

          {/* Settings Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-7 glass rounded-2xl p-6"
          >
            <SettingsPanel
              settings={game.settings}
              isHost={isHost}
              onUpdateSettings={updateSettings}
            />
          </motion.div>
        </div>

        {/* Play actions bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <button
            onClick={handleExit}
            className="w-full sm:w-auto py-3.5 px-6 rounded-xl border border-surface-700 hover:border-surface-600 text-surface-400 hover:text-surface-200 text-sm font-semibold transition-colors cursor-pointer"
          >
            {t('lobby.leave')}
          </button>

          <div className="w-full sm:w-auto flex flex-col sm:items-end gap-2">
            {isHost ? (
              <button
                disabled={!canStart || starting}
                onClick={handleStartGame}
                className="w-full sm:w-auto py-4 px-8 rounded-xl font-bold text-base gradient-brand text-white shadow-lg cursor-pointer
                           disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
              >
                {starting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    {t('lobby.starting')}
                  </div>
                ) : (
                  t('lobby.start')
                )}
              </button>
            ) : (
              <div className="text-center sm:text-right">
                <p className="text-surface-300 text-sm font-semibold animate-pulse">
                  {t('lobby.waitingHost')}
                </p>
              </div>
            )}
            {!canStart && isHost && (
              <p className="text-dare-400 text-xs text-center sm:text-right font-medium">
                {t('lobby.needPlayers')}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
