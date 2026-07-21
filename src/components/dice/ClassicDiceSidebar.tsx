import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { DiceResult } from '../../types/game';
import { randomBool, randomInt } from '../../utils/random';
import { PromptDiceCanvas } from './DiceRoller';

const FACE_SIZE = 2.4;
const HALF_FACE = FACE_SIZE / 2;
const PIP_OFFSET = 0.46;
const PIP_Z = HALF_FACE + 0.014;

type RollState = {
  startedAt: number;
  duration: number;
  from: THREE.Euler;
  to: THREE.Euler;
  final: THREE.Euler;
  value: number;
};

type FaceAxis = 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom';

const FACE_ROTATIONS: Record<FaceAxis, THREE.Euler> = {
  front: new THREE.Euler(0, 0, 0),
  back: new THREE.Euler(0, Math.PI, 0),
  right: new THREE.Euler(0, Math.PI / 2, 0),
  left: new THREE.Euler(0, -Math.PI / 2, 0),
  top: new THREE.Euler(-Math.PI / 2, 0, 0),
  bottom: new THREE.Euler(Math.PI / 2, 0, 0),
};

const FACE_VALUES: { value: number; axis: FaceAxis }[] = [
  { value: 1, axis: 'front' },
  { value: 2, axis: 'right' },
  { value: 3, axis: 'top' },
  { value: 4, axis: 'bottom' },
  { value: 5, axis: 'left' },
  { value: 6, axis: 'back' },
];

export function ClassicDiceSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [promptResult, setPromptResult] = useState<DiceResult>(null);
  const [isPromptRolling, setIsPromptRolling] = useState(false);
  const promptTimerRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const diceRef = useRef<THREE.Group | null>(null);
  const rollRef = useRef<RollState | null>(null);
  const idleRef = useRef(true);

  useEffect(() => {
    return () => {
      if (promptTimerRef.current !== null) {
        window.clearTimeout(promptTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(4.2, 4, 6.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);
    scene.add(new THREE.AmbientLight(0xffffff, 1.15));

    const dice = createDiceModel();
    dice.rotation.copy(getLandingRotation(1));
    diceRef.current = dice;
    scene.add(dice);

    let frameId = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const { width, height } = parent.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    resize();

    const render = (now: number) => {
      const activeRoll = rollRef.current;

      if (activeRoll) {
        const progress = Math.min((now - activeRoll.startedAt) / activeRoll.duration, 1);
        const eased = easeOutCubic(progress);

        dice.rotation.set(
          THREE.MathUtils.lerp(activeRoll.from.x, activeRoll.to.x, eased),
          THREE.MathUtils.lerp(activeRoll.from.y, activeRoll.to.y, eased),
          THREE.MathUtils.lerp(activeRoll.from.z, activeRoll.to.z, eased)
        );

        if (progress >= 1) {
          dice.rotation.copy(activeRoll.final);
          setValue(activeRoll.value);
          rollRef.current = null;
          setIsRolling(false);
        }
      } else if (idleRef.current) {
        dice.rotation.x += Math.sin(now / 900) * 0.0009;
        dice.rotation.y += 0.002;
      }

      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
      renderer.dispose();
      disposeObject(scene);
      diceRef.current = null;
      rollRef.current = null;
    };
  }, []);

  const rollClassicDice = () => {
    const dice = diceRef.current;
    if (!dice || isRolling) return;

    const nextValue = randomInt(6) + 1;
    const landing = getLandingRotation(nextValue);
    const extraTurns = 4 + randomInt(2);

    idleRef.current = false;
    rollRef.current = {
      startedAt: performance.now(),
      duration: 1450,
      from: dice.rotation.clone(),
      to: new THREE.Euler(
        landing.x + Math.PI * 2 * extraTurns,
        landing.y + Math.PI * 2 * (extraTurns + 1),
        landing.z + Math.PI * 2 * extraTurns
      ),
      final: landing,
      value: nextValue,
    };

    setValue(null);
    setIsRolling(true);
  };

  const rollPromptDice = () => {
    if (isPromptRolling) return;
    if (promptTimerRef.current !== null) {
      window.clearTimeout(promptTimerRef.current);
    }

    setPromptResult(randomBool() ? 'truth' : 'dare');
    setIsPromptRolling(true);
    promptTimerRef.current = window.setTimeout(() => {
      setIsPromptRolling(false);
      promptTimerRef.current = null;
    }, 2000);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex pointer-events-none">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="pointer-events-auto absolute top-1/2 flex h-14 w-11 -translate-y-1/2 items-center justify-center rounded-l-xl border border-r-0 border-surface-700 bg-surface-900/95 shadow-2xl shadow-black/40 transition-[right,background-color] hover:bg-surface-800"
        style={{ right: isOpen ? 'min(23rem, calc(100vw - 3.5rem))' : 0 }}
        aria-label={isOpen ? 'Cerrar dado 3D' : 'Abrir dado 3D'}
      >
        <span className="grid h-6 w-6 grid-cols-2 gap-1 rounded-md border border-white/20 bg-white p-1">
          <span className="rounded-full bg-surface-950" />
          <span className="rounded-full bg-surface-950" />
          <span className="rounded-full bg-surface-950" />
          <span className="rounded-full bg-surface-950" />
        </span>
      </button>

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : '100%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        className="pointer-events-auto flex h-full w-[min(23rem,calc(100vw-3.5rem))] flex-col border-l border-surface-700/70 bg-surface-950/95 shadow-2xl shadow-black/50 backdrop-blur-xl"
      >
        <div className="flex items-center justify-between border-b border-surface-800 px-5 py-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.26em] text-surface-500">
              Dados
            </p>
            <h2 className="text-lg font-display font-black text-surface-50">Herramientas</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-surface-700 text-xl leading-none text-surface-300 transition-colors hover:bg-surface-800 hover:text-surface-50"
            aria-label="Cerrar panel"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <section className="rounded-xl border border-surface-800 bg-surface-900/30 p-3">
            <div className="mb-3">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-surface-500">
                Pregunta o Reto
              </p>
              <p className="mt-1 text-xs text-surface-400">Decide que baraja sacar.</p>
            </div>
            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-surface-800">
              <PromptDiceCanvas
                result={promptResult}
                isRolling={isPromptRolling}
                hasResult={promptResult !== null && !isPromptRolling}
              />
            </div>
            <div className="mt-4 grid grid-cols-[1fr_auto] items-center gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-surface-500">
                  Resultado
                </p>
                <p
                  className={`mt-1 text-2xl font-black uppercase ${
                    promptResult === 'truth'
                      ? 'text-truth-300'
                      : promptResult === 'dare'
                      ? 'text-dare-300'
                      : 'text-surface-50'
                  }`}
                >
                  {isPromptRolling ? '-' : promptResult === 'truth' ? 'Pregunta' : promptResult === 'dare' ? 'Reto' : '-'}
                </p>
              </div>
              <button
                type="button"
                onClick={rollPromptDice}
                disabled={isPromptRolling}
                className="rounded-xl bg-brand-500 px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-white shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPromptRolling ? 'Girando' : 'Tirar'}
              </button>
            </div>
          </section>

          <section className="mt-4 rounded-xl border border-surface-800 bg-surface-900/30 p-3">
            <div className="mb-3">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-surface-500">
                Dado clasico
              </p>
              <p className="mt-1 text-xs text-surface-400">Numero libre de 1 a 6.</p>
            </div>
            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-surface-800 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.12),transparent_45%),linear-gradient(180deg,rgba(108,92,231,0.12),rgba(8,8,11,0.4))]">
              <canvas ref={canvasRef} className="h-full w-full" data-testid="classic-dice-canvas" />
              <div className="pointer-events-none absolute inset-x-12 bottom-9 h-8 rounded-full bg-black/35 blur-xl" />
            </div>

            <div className="mt-4 grid grid-cols-[1fr_auto] items-center gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-surface-500">
                  Resultado
                </p>
                <p className="mt-1 text-5xl font-black tabular-nums text-surface-50">
                  {value ?? '-'}
                </p>
              </div>
              <button
                type="button"
                onClick={rollClassicDice}
                disabled={isRolling}
                className="rounded-xl bg-brand-500 px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-white shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRolling ? 'Girando' : 'Tirar'}
              </button>
            </div>
          </section>
        </div>
      </motion.aside>
    </div>
  );
}

function createDiceModel() {
  const group = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xf7f8ff,
    roughness: 0.42,
    metalness: 0.03,
  });
  const body = new THREE.Mesh(new RoundedBoxGeometry(FACE_SIZE, FACE_SIZE, FACE_SIZE, 10, 0.24), bodyMaterial);
  body.castShadow = true;
  group.add(body);

  const pipGeometry = new THREE.CircleGeometry(0.145, 36);
  const pipMaterial = new THREE.MeshStandardMaterial({
    color: 0x0a0a10,
    roughness: 0.6,
    metalness: 0,
    side: THREE.DoubleSide,
  });

  FACE_VALUES.forEach(({ value, axis }) => {
    const face = new THREE.Group();
    face.rotation.copy(FACE_ROTATIONS[axis]);
    getPipPositions(value).forEach(([x, y]) => {
      const pip = new THREE.Mesh(pipGeometry, pipMaterial);
      pip.position.set(x, y, PIP_Z);
      face.add(pip);
    });
    group.add(face);
  });

  return group;
}

function getPipPositions(value: number): [number, number][] {
  const d = PIP_OFFSET;
  const layouts: Record<number, [number, number][]> = {
    1: [[0, 0]],
    2: [
      [-d, d],
      [d, -d],
    ],
    3: [
      [-d, d],
      [0, 0],
      [d, -d],
    ],
    4: [
      [-d, d],
      [d, d],
      [-d, -d],
      [d, -d],
    ],
    5: [
      [-d, d],
      [d, d],
      [0, 0],
      [-d, -d],
      [d, -d],
    ],
    6: [
      [-d, d],
      [-d, 0],
      [-d, -d],
      [d, d],
      [d, 0],
      [d, -d],
    ],
  };

  return layouts[value] || layouts[1];
}

function getLandingRotation(value: number) {
  const leanX = -0.22;
  const leanY = 0.34;
  const leanZ = -0.04;

  const rotations: Record<number, THREE.Euler> = {
    1: new THREE.Euler(leanX, leanY, leanZ),
    2: new THREE.Euler(leanX, -Math.PI / 2 + leanY, leanZ),
    3: new THREE.Euler(Math.PI / 2 + leanX, leanY, leanZ),
    4: new THREE.Euler(-Math.PI / 2 + leanX, leanY, leanZ),
    5: new THREE.Euler(leanX, Math.PI / 2 + leanY, leanZ),
    6: new THREE.Euler(leanX, Math.PI + leanY, leanZ),
  };

  return rotations[value] || rotations[1];
}

function easeOutCubic(value: number) {
  return 1 - Math.pow(1 - value, 3);
}

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => material.dispose());
  });
}
