// ============================================
// GameCard Component - Animated Game Card
// ============================================

import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import type { Card, GamePhase } from '../../types/game';
import { useI18n } from '../../i18n/i18n';

interface GameCardProps {
  card: Card | null;
  isMyTurn: boolean;
  phase: GamePhase;
  onComplete: () => void;
  currentPlayerName: string;
}

export function GameCard({ card, isMyTurn, phase, onComplete, currentPlayerName }: GameCardProps) {
  const { t } = useI18n();
  const isDealing = phase === 'dealing-card';
  const isShowing = phase === 'showing-card' || phase === 'card-complete';

  if (!card) {
    if (isDealing) {
      return (
        <div className="flex min-h-[300px] flex-col items-center justify-center p-8">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-3 border-brand-500/30 border-t-brand-500" />
          <p className="animate-pulse text-sm font-semibold text-surface-400">
            {t('card.dealing')}
          </p>
        </div>
      );
    }
    return null;
  }

  const isTruth = card.type === 'truth';
  const chiles = '🌶️'.repeat(card.level);
  const penaltyText = `${card.level} ${card.level === 1 ? t('card.drinkSingular') : t('card.drinkPlural')}`;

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

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center justify-center space-y-6">
      <div className="flex min-h-[320px] w-full items-center justify-center [perspective:1000px]">
        <motion.div
          initial="hidden"
          animate={isDealing ? 'dealing' : 'revealed'}
          variants={cardVariants}
          className={`glass relative flex aspect-[2.8/4] w-full flex-col justify-between rounded-3xl border-2 p-6 shadow-2xl md:p-8 ${
            isTruth
              ? 'border-truth-500/40 shadow-glow-truth/25'
              : 'border-dare-500/40 shadow-glow-dare/25'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-black uppercase tracking-widest ${
                isTruth
                  ? 'border-truth-500/30 bg-truth-500/10 text-truth-400'
                  : 'border-dare-500/30 bg-dare-500/10 text-dare-400'
              }`}
            >
              {isTruth ? `🕵️ ${t('card.truth')}` : `🔥 ${t('card.dare')}`}
            </span>

            <span className="flex items-center gap-1 rounded-full border border-surface-700/50 bg-surface-900/60 px-2.5 py-0.5 text-sm font-bold">
              {chiles}
            </span>
          </div>

          <div className="my-6 flex flex-1 flex-col justify-center">
            <p className="text-shadow text-center font-display text-lg font-bold leading-relaxed text-surface-50 md:text-xl">
              {isShowing ? card.text : t('card.revealing')}
            </p>
            {isShowing && (
              <div className="mt-5 rounded-xl border border-dare-500/25 bg-dare-500/10 px-4 py-3 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-dare-300">
                  {t('card.ifPass')}
                </p>
                <p className="mt-1 text-sm font-bold text-surface-100">
                  {isTruth ? t('card.noAnswer') : t('card.noComplete')} = {penaltyText}
                </p>
              </div>
            )}
          </div>

          <div className="mt-auto flex flex-wrap justify-center gap-1.5 border-t border-surface-800/80 pt-4">
            {card.alcohol && <CardBadge>🍺 {t('card.tag.drink')}</CardBadge>}
            {card.physical && <CardBadge>{t('card.tag.physical')}</CardBadge>}
            {card.group && <CardBadge>{t('card.tag.group')}</CardBadge>}
            {card.phone && <CardBadge>📱 {t('card.tag.phone')}</CardBadge>}
            {card.screenShare && <CardBadge>📺 {t('card.tag.screen')}</CardBadge>}
            {card.nudity && <CardBadge>🔞 {t('card.tag.clothes')}</CardBadge>}
            {card.streamSafe && (
              <span className="rounded border border-surface-800 bg-surface-800 px-2 py-0.5 text-[10px] font-semibold text-surface-400">
                🛡️ {t('card.tag.safe')}
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {isShowing && (
        <div className="w-full text-center">
          {isMyTurn ? (
            phase !== 'card-complete' ? (
              <button
                onClick={onComplete}
                className="w-full cursor-pointer rounded-xl bg-green-500 px-6 py-4 font-bold text-white shadow-lg transition-colors hover:bg-green-600"
              >
                {t('card.resolvedAction')}
              </button>
            ) : (
              <p className="animate-pulse text-sm font-semibold text-green-400">
                {t('card.resolved')}
              </p>
            )
          ) : (
            <p className="text-sm font-semibold text-surface-400">
              {phase === 'card-complete'
                ? t('card.waitResolved', { name: currentPlayerName })
                : t('card.waiting', { name: currentPlayerName })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function CardBadge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded border border-surface-700 bg-surface-800 px-2 py-0.5 text-[10px] font-semibold text-surface-300">
      {children}
    </span>
  );
}
