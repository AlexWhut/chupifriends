// ============================================
// GameCard Component — Animated Game Card
// ============================================

import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import type { Card, GamePhase } from '../../types/game';

interface GameCardProps {
  card: Card | null;
  isMyTurn: boolean;
  phase: GamePhase;
  onComplete: () => void;
  currentPlayerName: string;
}

export function GameCard({ card, isMyTurn, phase, onComplete, currentPlayerName }: GameCardProps) {
  const isDealing = phase === 'dealing-card';
  const isShowing = phase === 'showing-card' || phase === 'card-complete';

  if (!card) {
    if (isDealing) {
      return (
        <div className="flex flex-col items-center justify-center p-8 min-h-[300px]">
          <div className="w-12 h-12 rounded-full border-3 border-brand-500/30 border-t-brand-500 animate-spin mb-4" />
          <p className="text-surface-400 text-sm font-semibold animate-pulse">
            Repartiendo carta...
          </p>
        </div>
      );
    }
    return null;
  }

  const isTruth = card.type === 'truth';

  // Framer Motion Card Variants
  const cardVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 200,
      scale: 0.8,
      rotateY: -180,
    },
    dealing: {
      opacity: [0, 1, 1],
      y: [200, -20, 0],
      scale: [0.8, 1.05, 1],
      rotateY: [-180, -90, 0],
      transition: {
        duration: 1.5,
        ease: [0.25, 1, 0.5, 1],
      },
    },
    revealed: {
      opacity: 1,
      y: 0,
      scale: 1,
      rotateY: 0,
    },
  };

  const chiles = '🌶️'.repeat(card.level);

  return (
    <div className="flex flex-col items-center justify-center space-y-6 w-full max-w-sm mx-auto">
      {/* Outer wrapper to handle 3D depth */}
      <div className="w-full [perspective:1000px] min-h-[320px] flex items-center justify-center">
        <motion.div
          initial="hidden"
          animate={isDealing ? 'dealing' : 'revealed'}
          variants={cardVariants}
          className={`relative w-full aspect-[2.8/4] glass rounded-3xl p-6 md:p-8 flex flex-col justify-between border-2 shadow-2xl
            ${
              isTruth
                ? 'border-truth-500/40 shadow-glow-truth/25'
                : 'border-dare-500/40 shadow-glow-dare/25'
            }`}
        >
          {/* Card Header */}
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border
                ${
                  isTruth
                    ? 'bg-truth-500/10 border-truth-500/30 text-truth-400'
                    : 'bg-dare-500/10 border-dare-500/30 text-dare-400'
                }`}
            >
              {isTruth ? '🕵️ Verdad' : '🔥 Reto'}
            </span>

            <span className="text-sm font-bold flex items-center gap-1 bg-surface-900/60 rounded-full px-2.5 py-0.5 border border-surface-700/50">
              {chiles}
            </span>
          </div>

          {/* Card Body - Content */}
          <div className="flex-1 flex flex-col justify-center my-6">
            <p className="text-lg md:text-xl font-bold text-surface-50 text-center leading-relaxed font-display text-shadow">
              {isShowing ? card.text : 'Revelando carta...'}
            </p>
          </div>

          {/* Card Footer - Traits/Badges */}
          <div className="flex flex-wrap gap-1.5 justify-center mt-auto border-t border-surface-800/80 pt-4">
            {card.alcohol && (
              <span className="bg-surface-800 text-surface-300 text-[10px] font-semibold px-2 py-0.5 rounded border border-surface-700">
                🍺 Beber
              </span>
            )}
            {card.phone && (
              <span className="bg-surface-800 text-surface-300 text-[10px] font-semibold px-2 py-0.5 rounded border border-surface-700">
                📱 Móvil
              </span>
            )}
            {card.screenShare && (
              <span className="bg-surface-800 text-surface-300 text-[10px] font-semibold px-2 py-0.5 rounded border border-surface-700">
                📺 Pantalla
              </span>
            )}
            {card.nudity && (
              <span className="bg-surface-800 text-surface-300 text-[10px] font-semibold px-2 py-0.5 rounded border border-surface-700">
                🔞 Ropa
              </span>
            )}
            {card.streamSafe && (
              <span className="bg-surface-800 text-surface-400 text-[10px] font-semibold px-2 py-0.5 rounded border border-surface-800">
                🛡️ Seguro
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {/* Completion Control */}
      {isShowing && (
        <div className="w-full text-center">
          {isMyTurn ? (
            phase !== 'card-complete' ? (
              <button
                onClick={onComplete}
                className="w-full py-4 px-6 rounded-xl font-bold bg-green-500 hover:bg-green-600 text-white shadow-lg cursor-pointer transition-colors"
              >
                Completado ✓
              </button>
            ) : (
              <p className="text-green-400 font-semibold text-sm animate-pulse">
                ¡Carta completada! Espera el siguiente turno.
              </p>
            )
          ) : (
            <p className="text-surface-400 text-sm font-semibold">
              {phase === 'card-complete'
                ? `¡${currentPlayerName} completó su reto!`
                : `Esperando a que ${currentPlayerName} responda/juegue...`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
