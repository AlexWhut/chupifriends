// ============================================
// DiceRoller Component - Custom 3D Question/Dare Dice
// ============================================

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { DiceResult, GamePhase } from '../../types/game';

interface DiceRollerProps {
  result: DiceResult;
  isMyTurn: boolean;
  onRoll: () => void;
  phase: GamePhase;
  currentPlayerName: string;
}

type DiceFaceKind = 'truth' | 'dare';

interface DiceFace {
  id: string;
  kind: DiceFaceKind;
  label: string;
  icon: string;
  transform: string;
  landing: {
    rotateX: number;
    rotateY: number;
    rotateZ: number;
  };
}

const FACES: DiceFace[] = [
  {
    id: 'front-question',
    kind: 'truth',
    label: 'Pregunta',
    icon: '?',
    transform: 'translateZ(76px)',
    landing: { rotateX: -10, rotateY: 0, rotateZ: 0 },
  },
  {
    id: 'right-question',
    kind: 'truth',
    label: 'Pregunta',
    icon: '?',
    transform: 'rotateY(90deg) translateZ(76px)',
    landing: { rotateX: -8, rotateY: -90, rotateZ: 0 },
  },
  {
    id: 'top-question',
    kind: 'truth',
    label: 'Pregunta',
    icon: '?',
    transform: 'rotateX(90deg) translateZ(76px)',
    landing: { rotateX: -100, rotateY: 8, rotateZ: 0 },
  },
  {
    id: 'back-dare',
    kind: 'dare',
    label: 'Reto',
    icon: '!',
    transform: 'rotateY(180deg) translateZ(76px)',
    landing: { rotateX: -10, rotateY: 180, rotateZ: 0 },
  },
  {
    id: 'left-dare',
    kind: 'dare',
    label: 'Reto',
    icon: '!',
    transform: 'rotateY(-90deg) translateZ(76px)',
    landing: { rotateX: -8, rotateY: 90, rotateZ: 0 },
  },
  {
    id: 'bottom-dare',
    kind: 'dare',
    label: 'Reto',
    icon: '!',
    transform: 'rotateX(-90deg) translateZ(76px)',
    landing: { rotateX: 80, rotateY: -10, rotateZ: 0 },
  },
];

export function DiceRoller({ result, isMyTurn, onRoll, phase, currentPlayerName }: DiceRollerProps) {
  const isRolling = phase === 'rolling-dice';
  const hasResult =
    phase === 'dice-result' ||
    phase === 'dealing-card' ||
    phase === 'showing-card' ||
    phase === 'card-complete';

  const landingFace = useMemo(() => {
    if (!result) return null;

    const faces = FACES.filter((face) => face.kind === result);
    return faces[Math.floor(Math.random() * faces.length)];
  }, [result]);

  const targetRotation = landingFace?.landing || { rotateX: -16, rotateY: 24, rotateZ: -6 };

  const diceAnimation = isRolling
    ? {
        rotateX: [targetRotation.rotateX, 210, 525, 810 + targetRotation.rotateX],
        rotateY: [targetRotation.rotateY, -160, 380, 720 + targetRotation.rotateY],
        rotateZ: [targetRotation.rotateZ, 35, -28, targetRotation.rotateZ],
        y: [0, -20, 8, -6, 0],
        scale: [1, 1.08, 0.96, 1.04, 1],
      }
    : {
        rotateX: targetRotation.rotateX,
        rotateY: targetRotation.rotateY,
        rotateZ: targetRotation.rotateZ,
        y: 0,
        scale: hasResult ? 1.04 : 1,
      };

  const canRoll = isMyTurn && !isRolling && !hasResult;

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-7">
      <button
        type="button"
        disabled={!canRoll}
        onClick={onRoll}
        className="relative h-[240px] w-[240px] cursor-pointer disabled:cursor-default"
        aria-label="Tirar dado"
      >
        <div className="absolute inset-0 rounded-full bg-black/35 blur-2xl translate-y-14 scale-x-75" />
        <div className="absolute inset-0 flex items-center justify-center [perspective:1100px]">
          <motion.div
            animate={diceAnimation}
            transition={{
              duration: isRolling ? 2.05 : 0.65,
              ease: isRolling ? [0.16, 1, 0.3, 1] : 'easeOut',
            }}
            whileHover={canRoll ? { scale: 1.06, y: -4 } : undefined}
            whileTap={canRoll ? { scale: 0.96 } : undefined}
            className="relative h-[152px] w-[152px] [transform-style:preserve-3d]"
          >
            {FACES.map((face) => (
              <DiceFacePanel key={face.id} face={face} />
            ))}
          </motion.div>
        </div>
      </button>

      <div className="min-h-[72px] text-center">
        {isRolling && (
          <p className="text-surface-300 font-semibold text-sm animate-pulse">
            {isMyTurn ? 'Estás tirando el dado...' : `${currentPlayerName} está tirando el dado...`}
          </p>
        )}

        {!isRolling && !hasResult && (
          <div>
            {isMyTurn ? (
              <button
                type="button"
                onClick={onRoll}
                className="py-3 px-6 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-lg cursor-pointer transition-all animate-pulse-glow"
              >
                Tirar dado
              </button>
            ) : (
              <p className="text-surface-400 font-semibold text-sm">
                Esperando a que <span className="text-brand-400">{currentPlayerName}</span> tire el dado...
              </p>
            )}
          </div>
        )}

        {hasResult && !isRolling && (
          <div className="animate-fade-in flex flex-col items-center space-y-1">
            <p className="text-surface-400 text-xs">Resultado</p>
            <span
              className={`text-2xl font-black uppercase ${
                result === 'truth' ? 'text-truth-400' : 'text-dare-400'
              }`}
            >
              {result === 'truth' ? 'Pregunta' : 'Reto'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function DiceFacePanel({ face }: { face: DiceFace }) {
  const isQuestion = face.kind === 'truth';
  const faceStyle = isQuestion
    ? 'from-truth-400 via-truth-600 to-truth-800 border-truth-200/80 shadow-glow-truth'
    : 'from-dare-400 via-dare-600 to-dare-800 border-dare-200/80 shadow-glow-dare';

  return (
    <div
      className={`absolute inset-0 rounded-[28px] border-2 bg-gradient-to-br ${faceStyle}
                  [backface-visibility:hidden] overflow-hidden`}
      style={{ transform: face.transform }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.34),transparent_34%),linear-gradient(145deg,rgba(255,255,255,0.18),transparent_42%,rgba(0,0,0,0.24))]" />
      <div className="absolute inset-[10px] rounded-[20px] border border-white/25" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center text-white">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/18 border border-white/25 text-5xl font-black leading-none shadow-lg">
          {face.icon}
        </span>
        <span className="mt-4 text-base font-black uppercase">{face.label}</span>
      </div>
    </div>
  );
}
