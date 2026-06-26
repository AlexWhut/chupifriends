import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { DiceRoller } from '../components/dice/DiceRoller';
import { GameCard } from '../components/card/GameCard';
import { CardEngine } from '../engine/CardEngine';
import { mockDb } from '../engine/MockDatabase';
import { DEFAULT_SETTINGS } from '../types/game';
import type { Card, DiceResult, GamePhase, GameSettings, SpicyLevel } from '../types/game';

const STREAM_LOCAL_SETTINGS: GameSettings = {
  ...DEFAULT_SETTINGS,
  streamMode: true,
  allowNudity: false,
  allowPhone: false,
  allowScreenShare: false,
};

export function LocalPlayPage({ streamOnly = false }: { streamOnly?: boolean }) {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<GameSettings>(
    streamOnly ? STREAM_LOCAL_SETTINGS : DEFAULT_SETTINGS
  );
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<GamePhase>('waiting-for-roll');
  const [diceResult, setDiceResult] = useState<DiceResult>(null);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [usedCardIds, setUsedCardIds] = useState<string[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const diceTimerRef = useRef<number | null>(null);
  const cardTimerRef = useRef<number | null>(null);

  const allCards = mockDb.getCards();
  const availableTruths = CardEngine.filterCards(allCards, settings, 'truth').length;
  const availableDares = CardEngine.filterCards(allCards, settings, 'dare').length;

  useEffect(() => {
    return () => {
      clearTimer(diceTimerRef);
      clearTimer(cardTimerRef);
    };
  }, []);

  const updateSettings = (nextSettings: Partial<GameSettings>) => {
    setSettings((current) => ({ ...current, ...nextSettings }));
    setError(null);
  };

  const startSession = () => {
    if (availableTruths === 0 || availableDares === 0) {
      setError('Con estos filtros faltan preguntas o retos. Afloja algun filtro antes de empezar.');
      return;
    }

    setError(null);
    setStarted(true);
    setPhase('waiting-for-roll');
    setDiceResult(null);
    setActiveCard(null);
    setUsedCardIds([]);
  };

  const resetSession = () => {
    clearTimer(diceTimerRef);
    clearTimer(cardTimerRef);
    setStarted(false);
    setPhase('waiting-for-roll');
    setDiceResult(null);
    setActiveCard(null);
    setUsedCardIds([]);
    setIsRolling(false);
    setError(null);
  };

  const rollDice = () => {
    if (!started || isRolling || phase !== 'waiting-for-roll') return;

    clearTimer(diceTimerRef);
    setIsRolling(true);
    setPhase('rolling-dice');
    const result: DiceResult = Math.random() < 0.5 ? 'truth' : 'dare';
    setDiceResult(result);

    diceTimerRef.current = window.setTimeout(() => {
      setPhase('dice-result');
      setIsRolling(false);
      diceTimerRef.current = null;
    }, 2100);
  };

  const drawCard = (type: 'truth' | 'dare') => {
    if (!started || phase !== 'dice-result') return;

    const filtered = CardEngine.filterCards(allCards, settings, type);
    if (filtered.length === 0) {
      setError('No hay cartas disponibles para este resultado con los filtros actuales.');
      return;
    }

    const available = filtered.filter((card) => !usedCardIds.includes(card.id));
    const pool = available.length > 0 ? available : filtered;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const nextUsed = available.length > 0 ? [...usedCardIds, chosen.id] : [chosen.id];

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
    clearTimer(diceTimerRef);
    clearTimer(cardTimerRef);
    setPhase('waiting-for-roll');
    setDiceResult(null);
    setActiveCard(null);
  };

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="absolute inset-0 gradient-mesh" />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 py-4 md:px-6 md:py-6">
        <header className="glass mb-4 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-surface-500">
                {streamOnly ? 'Modo local stream' : 'Modo local'}
              </p>
              <h1 className="text-2xl font-display font-black text-gradient-brand">
                {streamOnly ? 'Dado para Discord' : 'Solo tirar dado'}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/login')}
                className="rounded-xl border border-surface-700 px-4 py-2 text-sm font-semibold text-surface-300 hover:border-surface-600 hover:text-surface-100"
              >
                Volver
              </button>
              <button
                onClick={resetSession}
                className="rounded-xl border border-dare-500/30 px-4 py-2 text-sm font-semibold text-dare-400 hover:bg-dare-500/10"
              >
                Reiniciar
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
                  <h2 className="text-xl font-bold text-surface-50">Filtros de partida</h2>
                  <p className="mt-1 text-sm text-surface-400">
                    {streamOnly
                      ? 'Configura el mazo y empieza. En stream se usa el dado local y se evitan retos que dependan de estar fisicamente juntos.'
                      : 'Configura el mazo y empieza. En local no hay jugadores ni turnos: se tira, sale carta y se pasa el movil si hace falta.'}
                  </p>
                </div>

                <LocalFilters settings={settings} streamOnly={streamOnly} onUpdateSettings={updateSettings} />

                {error && <p className="text-sm text-dare-400">{error}</p>}

                <button
                  onClick={startSession}
                  className="w-full rounded-xl bg-gradient-to-r from-brand-500 to-dare-500 px-6 py-4 font-bold text-white shadow-lg shadow-brand-500/20 sm:w-auto"
                >
                  {streamOnly ? 'Empezar local stream' : 'Empezar modo local'}
                </button>
              </div>

              <div className="rounded-2xl border border-surface-800 bg-surface-950/40 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-surface-500">Mazo disponible</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <DeckCounter label="Preguntas" value={availableTruths} tone="truth" />
                  <DeckCounter label="Retos" value={availableDares} tone="dare" />
                </div>
                <div className="mt-5 space-y-3 text-sm text-surface-300">
                  <p>1. Pulsa tirar dado.</p>
                  <p>2. Saca la carta que toque.</p>
                  <p>3. Marca completado.</p>
                  <p>4. Otra tirada.</p>
                </div>
              </div>
            </div>
          </motion.section>
        ) : (
          <main className="glass flex-1 rounded-2xl p-4 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-surface-500">
                  {streamOnly ? 'Modo local stream' : 'Modo local'}
                </p>
                <h2 className="text-xl font-bold text-surface-50">Tira el dado</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-truth-500/30 bg-truth-500/10 px-3 py-1 text-xs font-semibold text-truth-300">
                  {availableTruths} preguntas
                </span>
                <span className="rounded-full border border-dare-500/30 bg-dare-500/10 px-3 py-1 text-xs font-semibold text-dare-300">
                  {availableDares} retos
                </span>
              </div>
            </div>

            <div className="mb-4 text-center">
              <span className="inline-block rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-2 text-sm font-semibold text-brand-400">
                {phase === 'card-complete' ? 'Carta completada' : 'Listo para jugar'}
              </span>
            </div>

            <div className="flex justify-center">
              {(phase === 'waiting-for-roll' || phase === 'rolling-dice' || phase === 'dice-result') && (
                <DiceRoller
                  result={diceResult}
                  isMyTurn={true}
                    onRoll={rollDice}
                    phase={phase}
                    currentPlayerName={streamOnly ? 'Local stream' : 'Modo local'}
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

            {phase === 'dice-result' && diceResult && (
              <div className="mt-4 flex justify-center">
                <button
                  onClick={() => drawCard(diceResult)}
                  className={`w-full max-w-xs rounded-xl px-6 py-4 text-base font-extrabold text-white shadow-xl ${
                    diceResult === 'truth' ? 'gradient-truth' : 'gradient-dare'
                  }`}
                >
                  Sacar carta {diceResult === 'truth' ? 'Pregunta' : 'Reto'}
                </button>
              </div>
            )}

            {phase === 'card-complete' && (
              <div className="mt-5 flex justify-center">
                <button
                  onClick={nextRoll}
                  className="w-full max-w-xs rounded-xl bg-brand-500 px-6 py-4 font-bold text-white hover:bg-brand-600"
                >
                  Otra tirada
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

function LocalFilters({
  settings,
  streamOnly,
  onUpdateSettings,
}: {
  settings: GameSettings;
  streamOnly: boolean;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
}) {
  const spicyLevels: { level: SpicyLevel; label: string; chiles: string }[] = [
    { level: 1, label: 'Suave', chiles: '1' },
    { level: 2, label: 'Normal', chiles: '2' },
    { level: 3, label: 'Picante', chiles: '3' },
  ];

  const updateRiskyToggle = (key: 'allowPhone' | 'allowScreenShare' | 'allowNudity') => {
    const nextValue = !settings[key];
    const nextSettings: Partial<GameSettings> = { [key]: nextValue };

    if (streamOnly && nextValue) {
      nextSettings.streamMode = false;
      if (key === 'allowNudity') {
        nextSettings.spicyLevel = 3;
      }
    }

    onUpdateSettings(nextSettings);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <label className="text-sm font-medium text-surface-300">Nivel de picante</label>
        <div className="grid grid-cols-3 gap-2">
          {spicyLevels.map(({ level, label, chiles }) => {
            const active = settings.spicyLevel === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => onUpdateSettings({ spicyLevel: level })}
                className={`rounded-xl border p-3 text-left transition-all ${
                  active
                    ? level === 1
                      ? 'border-truth-500/50 bg-truth-500/10 text-surface-50'
                      : level === 2
                      ? 'border-brand-500/50 bg-brand-500/10 text-surface-50'
                      : 'border-dare-500/50 bg-dare-500/10 text-surface-50'
                    : 'border-surface-700/50 bg-surface-800/30 text-surface-300 hover:bg-surface-800/60'
                }`}
              >
                <span className="block text-sm font-bold">{label}</span>
                <span className="mt-1 block text-xs text-surface-500">Nivel {chiles}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <LocalToggle
          label="Modo streamer"
          description={streamOnly ? 'Activo por defecto; puedes desactivarlo si quieres' : 'Oculta cartas menos seguras para directos'}
          checked={settings.streamMode}
          onChange={() => onUpdateSettings({ streamMode: !settings.streamMode })}
        />
        <LocalToggle
          label="Alcohol"
          description="Incluye cartas de beber"
          checked={settings.allowAlcohol}
          onChange={() => onUpdateSettings({ allowAlcohol: !settings.allowAlcohol })}
        />
        <LocalToggle
          label="Movil"
          description={streamOnly ? 'Desactivado por defecto; puedes activarlo si quieres' : 'Incluye retos de mostrar el movil'}
          checked={settings.allowPhone}
          onChange={() => updateRiskyToggle('allowPhone')}
        />
        <LocalToggle
          label="Pantalla"
          description={streamOnly ? 'Desactivado por defecto; puedes activarlo si quieres' : 'Incluye retos de Discord o escritorio'}
          checked={settings.allowScreenShare}
          onChange={() => updateRiskyToggle('allowScreenShare')}
        />
        <LocalToggle
          label="Ropa"
          description={streamOnly ? 'Activa cartas de quitarse ropa y sube a Picante' : 'Permite cartas marcadas como ropa'}
          checked={settings.allowNudity}
          onChange={() => updateRiskyToggle('allowNudity')}
        />
      </div>
    </div>
  );
}

function LocalToggle({
  label,
  description,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onChange}
      className="flex w-full items-start justify-between rounded-xl border border-surface-800/60 bg-surface-800/20 p-3.5 text-left transition-colors hover:bg-surface-800/40 disabled:cursor-not-allowed disabled:opacity-70"
    >
      <span className="pr-4">
        <span className="block text-sm font-semibold text-surface-200">{label}</span>
        <span className="mt-0.5 block text-[10px] leading-4 text-surface-500">{description}</span>
      </span>
      <span
        className={`mt-0.5 flex h-5 w-9 flex-shrink-0 items-center rounded-full p-0.5 transition-all ${
          checked ? 'bg-brand-500' : 'bg-surface-700/80'
        }`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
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
