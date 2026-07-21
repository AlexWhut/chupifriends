import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { ClassicDiceSidebar } from '../components/dice/ClassicDiceSidebar';
import { GameCard } from '../components/card/GameCard';
import { Deck3D } from '../components/card/Deck3D';
import { GameFilters } from '../components/settings/GameFilters';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { CardEngine } from '../engine/CardEngine';
import { mockDb } from '../engine/MockDatabase';
import { DEFAULT_SETTINGS } from '../types/game';
import { normalizeGameSettings } from '../utils/settingsRules';
import type { Card, GamePhase, GameSettings } from '../types/game';
import { useI18n } from '../i18n/i18n';

const STREAM_LOCAL_SETTINGS: GameSettings = normalizeGameSettings(DEFAULT_SETTINGS, {
  streamMode: true,
});

export function LocalPlayPage({ streamOnly = false }: { streamOnly?: boolean }) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [settings, setSettings] = useState<GameSettings>(
    streamOnly ? STREAM_LOCAL_SETTINGS : DEFAULT_SETTINGS
  );
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<GamePhase>('waiting-for-roll');
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [usedCardIds, setUsedCardIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const cardTimerRef = useRef<number | null>(null);

  const allCards = mockDb.getCards();
  const filteredTruths = CardEngine.filterCards(allCards, settings, 'truth');
  const filteredDares = CardEngine.filterCards(allCards, settings, 'dare');
  const totalTruths = filteredTruths.length;
  const totalDares = filteredDares.length;
  const remainingTruths = filteredTruths.filter((card) => !usedCardIds.includes(card.id)).length;
  const remainingDares = filteredDares.filter((card) => !usedCardIds.includes(card.id)).length;

  useEffect(() => {
    return () => {
      clearTimer(cardTimerRef);
    };
  }, []);

  const updateSettings = (nextSettings: Partial<GameSettings>) => {
    setSettings((current) => normalizeGameSettings(current, nextSettings));
    setError(null);
  };

  const startSession = () => {
    if (totalTruths === 0 && totalDares === 0) {
      setError('No hay cartas disponibles con estos filtros. Afloja algun filtro antes de empezar.');
      return;
    }

    setError(null);
    setStarted(true);
    setPhase('waiting-for-roll');
    setActiveCard(null);
    setUsedCardIds([]);
  };

  const resetSession = () => {
    clearTimer(cardTimerRef);
    setStarted(false);
    setPhase('waiting-for-roll');
    setActiveCard(null);
    setUsedCardIds([]);
    setError(null);
  };

  const drawChoiceCard = (type: 'truth' | 'dare') => {
    if (!started) return;
    if (phase !== 'waiting-for-roll' && phase !== 'card-complete') return;
    drawFilteredCard(type);
  };

  const drawFilteredCard = (type: 'truth' | 'dare') => {
    const filtered = type === 'truth' ? filteredTruths : filteredDares;
    if (filtered.length === 0) {
      setError('No hay cartas disponibles para este resultado con los filtros actuales.');
      return;
    }

    const available = filtered.filter((card) => !usedCardIds.includes(card.id));
    if (available.length === 0) {
      setError(`No quedan ${type === 'truth' ? 'preguntas' : 'retos'} en esta baraja. Reinicia la partida o cambia filtros.`);
      return;
    }

    const chosen = available[Math.floor(Math.random() * available.length)];
    const nextUsed = [...usedCardIds, chosen.id];

    clearTimer(cardTimerRef);
    setError(null);
    setActiveCard(chosen);
    setUsedCardIds(nextUsed);
    setPhase('dealing-card');

    cardTimerRef.current = window.setTimeout(() => {
      setPhase('showing-card');
      cardTimerRef.current = null;
    }, 1500);
  };

  const completeCard = () => {
    if (!started || phase !== 'showing-card') return;
    setPhase('card-complete');
  };

  const nextRoll = () => {
    if (!started) return;
    clearTimer(cardTimerRef);
    setPhase('waiting-for-roll');
    setActiveCard(null);
  };

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="absolute inset-0 gradient-mesh" />
      <ClassicDiceSidebar />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 py-4 md:px-6 md:py-6">
        <header className="glass mb-4 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-surface-500">
                {streamOnly ? t('local.streamMode') : t('local.mode')}
              </p>
              <h1 className="text-2xl font-display font-black text-gradient-brand">
                {streamOnly ? t('local.streamTitle') : t('local.physicalTitle')}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSelector
                value={settings.language}
                onChange={(language) => updateSettings({ language })}
              />
              <button
                onClick={() => navigate('/login')}
                className="rounded-xl border border-surface-700 px-4 py-2 text-sm font-semibold text-surface-300 hover:border-surface-600 hover:text-surface-100"
              >
                {t('nav.back')}
              </button>
              <button
                onClick={resetSession}
                className="rounded-xl border border-dare-500/30 px-4 py-2 text-sm font-semibold text-dare-400 hover:bg-dare-500/10"
              >
                {t('nav.reset')}
              </button>
            </div>
          </div>
        </header>

        {!started ? (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass flex-1 rounded-2xl p-5 md:p-6"
          >
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-surface-50">{t('local.filtersTitle')}</h2>
                  <p className="mt-1 text-sm text-surface-400">
                    {streamOnly ? t('local.streamFiltersDesc') : t('local.filtersDesc')}
                  </p>
                </div>

                <GameFilters
                  settings={settings}
                  isEditable={true}
                  onUpdateSettings={updateSettings}
                  context={streamOnly ? 'stream' : 'local'}
                />

                {error && <p className="text-sm text-dare-400">{error}</p>}

                <button
                  onClick={startSession}
                  className="w-full rounded-xl bg-gradient-to-r from-brand-500 to-dare-500 px-6 py-4 font-bold text-white shadow-lg shadow-brand-500/20 sm:w-auto"
                >
                  {streamOnly ? t('local.startChoice') : t('local.start')}
                </button>
              </div>

              <div className="rounded-2xl border border-surface-800 bg-surface-950/40 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-surface-500">{t('local.availableDeck')}</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <DeckCounter label={t('local.questions')} value={started ? remainingTruths : totalTruths} tone="truth" />
                  <DeckCounter label={t('local.dares')} value={started ? remainingDares : totalDares} tone="dare" />
                </div>
                <div className="mt-5 space-y-3 text-sm text-surface-300">
                  <p>{t('local.step.choice1')}</p>
                  <p>{t('local.step.choice2')}</p>
                  <p>{t('local.step.penalty')}</p>
                  <p>{t('local.step.choice4')}</p>
                </div>
              </div>
            </div>
          </motion.section>
        ) : (
          <main className="glass flex-1 rounded-2xl p-4 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-surface-500">
                  {streamOnly ? t('local.streamMode') : t('local.mode')}
                </p>
                <h2 className="text-xl font-bold text-surface-50">
                  {t('local.pickDeck')}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-truth-500/30 bg-truth-500/10 px-3 py-1 text-xs font-semibold text-truth-300">
                  {remainingTruths} {t('local.questions').toLowerCase()}
                </span>
                <span className="rounded-full border border-dare-500/30 bg-dare-500/10 px-3 py-1 text-xs font-semibold text-dare-300">
                  {remainingDares} {t('local.dares').toLowerCase()}
                </span>
              </div>
            </div>

            <div className="mb-4 text-center">
              <span className="inline-block rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-2 text-sm font-semibold text-brand-400">
                {phase === 'card-complete'
                  ? t('local.cardDone')
                  : t('local.pickDeck')}
              </span>
            </div>

            <div className="flex justify-center">
              {phase === 'waiting-for-roll' && (
                <ChoiceDecks
                  availableTruths={remainingTruths}
                  availableDares={remainingDares}
                  onDraw={drawChoiceCard}
                />
              )}

              {(phase === 'dealing-card' || phase === 'showing-card' || phase === 'card-complete') && (
                <div className="w-full">
                  <GameCard
                    card={activeCard}
                    isMyTurn={true}
                    phase={phase}
                    onComplete={completeCard}
                    currentPlayerName={streamOnly ? 'Local stream' : 'Modo local'}
                  />
                </div>
              )}
            </div>

            {phase === 'card-complete' && (
              <div className="mt-5 flex justify-center">
                <button
                  onClick={nextRoll}
                  className="w-full max-w-xs rounded-xl bg-brand-500 px-6 py-4 font-bold text-white hover:bg-brand-600"
                >
                  {t('local.nextDecks')}
                </button>
              </div>
            )}
          </main>
        )}

        <AnimatePresence>
          {error && started && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mt-4 rounded-xl border border-dare-500/20 bg-dare-500/10 px-4 py-3 text-sm text-dare-300"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ChoiceDecks({
  availableTruths,
  availableDares,
  onDraw,
}: {
  availableTruths: number;
  availableDares: number;
  onDraw: (type: 'truth' | 'dare') => void;
}) {
  const { t } = useI18n();

  return (
    <div className="grid w-full max-w-4xl gap-4 md:grid-cols-2">
      <ChoiceDeckCard
        title={t('local.questions')}
        subtitle={t('local.deckBlue')}
        count={availableTruths}
        tone="truth"
        onClick={() => onDraw('truth')}
      />
      <ChoiceDeckCard
        title={t('local.dares')}
        subtitle={t('local.deckRed')}
        count={availableDares}
        tone="dare"
        onClick={() => onDraw('dare')}
      />
    </div>
  );
}

function ChoiceDeckCard({
  title,
  subtitle,
  count,
  tone,
  onClick,
}: {
  title: string;
  subtitle: string;
  count: number;
  tone: 'truth' | 'dare';
  onClick: () => void;
}) {
  const { t } = useI18n();
  const colorClass =
    tone === 'truth'
      ? 'border-truth-500/50 bg-truth-900/20 shadow-glow-truth/20 hover:border-truth-400/70'
      : 'border-dare-500/50 bg-dare-900/20 shadow-glow-dare/20 hover:border-dare-400/70';
  const labelColor = tone === 'truth' ? 'text-truth-300' : 'text-dare-300';

  return (
    <button
      type="button"
      disabled={count === 0}
      onClick={onClick}
      className={`relative min-h-[24rem] overflow-hidden rounded-2xl border-2 p-5 text-left shadow-2xl transition-all hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${colorClass}`}
    >
      <Deck3D tone={tone} title={title} subtitle={subtitle} count={count} />

      <div className="relative mt-5 flex items-center justify-between">
        <div>
          <p className={`text-xs font-black uppercase tracking-[0.28em] ${labelColor}`}>
            {subtitle}
          </p>
          <p className="mt-1 text-sm font-semibold text-surface-400">{t('local.tapToDraw')}</p>
        </div>
        <div className="text-right">
          <p className={`text-4xl font-black ${labelColor}`}>{count}</p>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-surface-500">
            {t('local.cardsAvailable')}
          </p>
        </div>
      </div>
    </button>
  );
}

function DeckCounter({ label, value, tone }: { label: string; value: number; tone: 'truth' | 'dare' }) {
  const colorClass =
    tone === 'truth'
      ? 'border-truth-500/30 bg-truth-500/10 text-truth-300'
      : 'border-dare-500/30 bg-dare-500/10 text-dare-300';

  return (
    <div className={`rounded-xl border p-4 ${colorClass}`}>
      <p className="text-xs font-bold uppercase tracking-[0.18em] opacity-80">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}

function clearTimer(timerRef: MutableRefObject<number | null>) {
  if (timerRef.current === null) return;
  window.clearTimeout(timerRef.current);
  timerRef.current = null;
}
