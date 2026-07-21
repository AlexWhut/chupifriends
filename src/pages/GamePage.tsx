// ============================================
// GamePage — Active Game Board
// ============================================

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../hooks/useGame';
import { DiceRoller } from '../components/dice/DiceRoller';
import { ClassicDiceSidebar } from '../components/dice/ClassicDiceSidebar';
import { GameCard } from '../components/card/GameCard';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { useI18n } from '../i18n/i18n';

export function GamePage() {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { t } = useI18n();
  
  const {
    game,
    players,
    currentPhase,
    activeCard,
    isMyTurn,
    isHost,
    rollDice,
    drawCard,
    completeCard,
    nextTurn,
    finishGame,
  } = useGame(gameId);

  const [ending, setEnding] = useState(false);

  // Redirect to results page when status is 'finished'
  useEffect(() => {
    if (game?.status === 'finished') {
      navigate(`/results/${gameId}`, { replace: true });
    }
  }, [game?.status, gameId, navigate]);

  if (isLoadingGame(game, players)) {
    return (
      <div className="flex items-center justify-center min-h-dvh">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-3 border-brand-500/30 border-t-brand-500 animate-spin" />
          <p className="text-surface-400 text-sm font-medium tracking-wide">
            Cargando tablero de juego...
          </p>
        </div>
      </div>
    );
  }

  if (errorState(gameId)) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-dvh overflow-hidden px-4">
        <div className="absolute inset-0 gradient-mesh" />
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 glass rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="text-dare-400 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-surface-50 mb-2">Error de Partida</h2>
          <p className="text-surface-400 text-sm mb-6">No se pudo cargar la sesión de juego.</p>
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

  const currentPlayer = players.find((p) => p.userId === game!.currentPlayerId || p.id === game!.currentPlayerId);
  const currentPlayerName = currentPlayer ? currentPlayer.name : 'Alguien';

  const handleFinishGame = async () => {
    if (!isHost) return;
    const confirmFinish = window.confirm('¿Seguro que quieres finalizar la partida?');
    if (!confirmFinish) return;
    
    try {
      setEnding(true);
      await finishGame();
    } catch (err) {
      console.error(err);
    } finally {
      setEnding(false);
    }
  };

  return (
    <div className="relative min-h-dvh flex flex-col lg:grid lg:grid-cols-12 overflow-y-auto">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh z-0 pointer-events-none" />
      <ClassicDiceSidebar />

      {/* Main Board Area (Left/Top) */}
      <main className="relative z-10 lg:col-span-8 flex flex-col min-h-[60vh] lg:min-h-dvh p-4 md:p-6 lg:p-8">
        
        {/* Header Bar */}
        <header className="flex items-center justify-between p-4 glass rounded-2xl mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-display font-black text-gradient-brand">
              ChupiFriends
            </h2>
            <span className="text-xs bg-surface-800 text-surface-400 font-semibold px-2 py-0.5 rounded border border-surface-700">
              {t('game.room')}: {game!.code}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSelector />
            <span className="text-xs text-surface-500 font-medium hidden sm:block">
              {t('game.round')}: {Math.floor(game!.currentTurn / players.length) + 1}
            </span>
            {isHost && (
              <button
                disabled={ending}
                onClick={handleFinishGame}
                className="py-1.5 px-3 rounded-lg border border-dare-500/30 text-dare-400 hover:bg-dare-500/10 text-xs font-bold transition-all cursor-pointer"
              >
                {ending ? t('game.finishing') : t('game.finish')}
              </button>
            )}
          </div>
        </header>

        {/* Turn Announcer Banner */}
        <div className="text-center mb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={game!.currentPlayerId}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className={`inline-block py-2 px-5 rounded-full border text-sm font-bold shadow-md
                ${
                  isMyTurn
                    ? 'bg-brand-500/10 border-brand-500/30 text-brand-400 animate-pulse-glow'
                    : 'bg-surface-800/60 border-surface-700/60 text-surface-300'
                }`}
            >
              {isMyTurn ? t('game.yourTurn') : t('game.turnOf', { name: currentPlayerName })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Active Stage Panel */}
        <div className="flex-1 flex items-center justify-center p-2">
          <div className="w-full">
            {/* Phase 1: Roll Dice */}
            {(currentPhase === 'waiting-for-roll' || currentPhase === 'rolling-dice') && (
              <DiceRoller
                result={game!.diceResult}
                isMyTurn={isMyTurn}
                onRoll={rollDice}
                phase={currentPhase}
                currentPlayerName={currentPlayerName}
              />
            )}

            {/* Phase 2: Dice Result / Draw Card Prompt */}
            {currentPhase === 'dice-result' && (
              <div className="flex flex-col items-center justify-center space-y-6">
                <DiceRoller
                  result={game!.diceResult}
                  isMyTurn={isMyTurn}
                  onRoll={rollDice}
                  phase={currentPhase}
                  currentPlayerName={currentPlayerName}
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full max-w-xs text-center"
                >
                  {isMyTurn ? (
                    <button
                      onClick={() => drawCard(game!.diceResult!)}
                      className={`w-full py-4 px-6 rounded-xl font-extrabold text-base text-white shadow-xl cursor-pointer transition-shadow animate-pulse-glow
                        ${game!.diceResult === 'truth' ? 'gradient-truth' : 'gradient-dare'}`}
                    >
                      {t('game.drawCard')} {game!.diceResult === 'truth' ? t('card.truth') : t('card.dare')}
                    </button>
                  ) : (
                    <p className="text-surface-400 font-semibold text-sm animate-pulse">
                      {t('game.waitDraw', { name: currentPlayerName })}
                    </p>
                  )}
                </motion.div>
              </div>
            )}

            {/* Phase 3: Dealing or Showing Card */}
            {(currentPhase === 'dealing-card' ||
              currentPhase === 'showing-card' ||
              currentPhase === 'card-complete') && (
              <GameCard
                card={activeCard}
                isMyTurn={isMyTurn}
                phase={currentPhase}
                onComplete={completeCard}
                currentPlayerName={currentPlayerName}
              />
            )}

            {/* Next Turn Control (Shown when card is completed) */}
            {currentPhase === 'card-complete' && (isMyTurn || isHost) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-center max-w-xs mx-auto"
              >
                <button
                  onClick={nextTurn}
                  className="w-full py-4 px-6 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-lg cursor-pointer transition-colors flex items-center justify-center gap-2"
                >
                  {t('game.nextTurn')}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* Players Sidebar / Roster (Right/Bottom) */}
      <aside className="relative z-10 lg:col-span-4 glass border-t lg:border-t-0 lg:border-l border-surface-800/80 p-6 flex flex-col justify-between max-h-[40vh] lg:max-h-dvh overflow-y-auto">
        <div className="space-y-4">
          <h3 className="text-surface-400 text-xs font-bold tracking-widest uppercase pb-2 border-b border-surface-800">
            {t('game.players')}
          </h3>

          <div className="space-y-3">
            {players.map((player) => {
              const isActive = player.userId === game!.currentPlayerId || player.id === game!.currentPlayerId;
              
              return (
                <motion.div
                  key={player.id}
                  layout
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all duration-300
                    ${
                      isActive
                        ? 'bg-brand-500/10 border-brand-500/40 shadow-glow-brand/5 scale-[1.02]'
                        : 'bg-surface-900/40 border-surface-800 hover:border-surface-700/50'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Active Turn Dot Indicator */}
                    <div
                      className={`w-2.5 h-2.5 rounded-full flex-shrink-0
                        ${isActive ? 'bg-brand-500 animate-ping' : 'bg-transparent'}`}
                    />
                    
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-lg bg-surface-800 flex items-center justify-center text-lg">
                      {player.avatar || '👤'}
                    </div>

                    {/* Name */}
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm text-surface-100">
                        {player.name}
                      </span>
                      {player.userId === game!.hostId && (
                        <span className="text-[9px] text-surface-500 font-bold uppercase tracking-wider">
                          Creador
                        </span>
                      )}
                    </div>
                  </div>

                  {isActive && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 border border-brand-500/20 rounded-full px-2.5 py-1">
                      Turno
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Footer info inside sidebar */}
        <div className="mt-8 pt-4 border-t border-surface-800/80 text-[10px] text-surface-600 text-center">
                    El turno activo se resalta automaticamente.
        </div>
      </aside>
    </div>
  );
}

// Helpers for state loading/errors
function isLoadingGame(game: any, players: any[]) {
  return !game || players.length === 0;
}

function errorState(gameId: string | undefined) {
  return !gameId;
}
