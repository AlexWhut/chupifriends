// ============================================
// ResultsPage — Game Over Leaderboard
// ============================================

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { GameEngine } from '../engine/GameEngine';
import type { Player } from '../types/game';

export function ResultsPage() {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!gameId) return;

    const fetchResults = async () => {
      try {
        setLoading(true);
        const playerList = await GameEngine.getPlayers(gameId);
        // Sort by score descending
        playerList.sort((a, b) => b.score - a.score);
        setPlayers(playerList);
      } catch (err) {
        console.error('Failed to load results:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [gameId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-dvh">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-3 border-brand-500/30 border-t-brand-500 animate-spin" />
          <p className="text-surface-400 text-sm font-medium tracking-wide">
            Cargando podio final...
          </p>
        </div>
      </div>
    );
  }

  const medals = ['👑', '🥈', '🥉'];

  return (
    <div className="relative flex flex-col items-center justify-center min-h-dvh overflow-y-auto px-4 py-8">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 glass rounded-3xl p-8 max-w-md w-full text-center shadow-card border border-surface-700/60"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }}
          className="text-6xl mb-4"
        >
          🏆
        </motion.div>
        
        <h1 className="text-3xl font-display font-black text-surface-50 mb-1">
          ¡Partida Terminada!
        </h1>
        <p className="text-surface-400 text-xs mb-8">
          Tablero final de puntuaciones
        </p>

        {/* Leaderboard list */}
        <div className="space-y-3 mb-8 text-left max-h-[350px] overflow-y-auto pr-1">
          {players.map((player, index) => {
            const placeIcon = index < 3 ? medals[index] : '👏';
            
            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.08 }}
                className={`flex items-center justify-between p-3.5 rounded-2xl border
                  ${
                    index === 0
                      ? 'bg-brand-500/10 border-brand-500/30 shadow-glow-brand/5'
                      : 'bg-surface-800/30 border-surface-800/80'
                  }`}
              >
                <div className="flex items-center gap-3">
                  {/* Position Medal */}
                  <span className="text-lg w-6 text-center">{placeIcon}</span>
                  
                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-lg bg-surface-800 flex items-center justify-center text-base">
                    {player.avatar || '👤'}
                  </div>
                  
                  {/* Name */}
                  <span className="font-bold text-sm text-surface-150 truncate max-w-[150px]">
                    {player.name}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 bg-surface-900/40 rounded-lg px-2.5 py-1 border border-surface-800/60">
                  <span className="font-mono text-sm font-black text-surface-50">
                    {player.score}
                  </span>
                  <span className="text-[10px] text-surface-500 font-semibold">pts</span>
                </div>
              </motion.div>
            );
          })}

          {players.length === 0 && (
            <p className="text-center text-surface-500 py-4 text-sm">
              No hay estadísticas para esta partida.
            </p>
          )}
        </div>

        {/* Play Again */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/')}
          className="w-full py-4 px-6 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-lg cursor-pointer transition-colors"
        >
          Volver al Inicio
        </motion.button>
      </motion.div>
    </div>
  );
}
