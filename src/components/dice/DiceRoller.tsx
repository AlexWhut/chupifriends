// ============================================
// DiceRoller Component - WebGL Question/Dare Dice
// ============================================

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { DiceResult, GamePhase } from '../../types/game';
import { randomArrayItem, randomInt } from '../../utils/random';

interface DiceRollerProps {
  result: DiceResult;
  isMyTurn: boolean;
  onRoll: () => void;
  phase: GamePhase;
  currentPlayerName: string;
}

type DiceFaceKind = 'truth' | 'dare';
type FaceAxis = 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom';

interface DiceFace {
  id: string;
  kind: DiceFaceKind;
  label: string;
  icon: string;
  axis: FaceAxis;
}

type RollState = {
  startedAt: number;
  duration: number;
  from: THREE.Euler;
  to: THREE.Euler;
  final: THREE.Euler;
};

const FACE_SIZE = 2.5;
const HALF_FACE = FACE_SIZE / 2;
const FACE_PLANE_SIZE = 2.12;

const FACE_ROTATIONS: Record<FaceAxis, THREE.Euler> = {
  front: new THREE.Euler(0, 0, 0),
  back: new THREE.Euler(0, Math.PI, 0),
  right: new THREE.Euler(0, Math.PI / 2, 0),
  left: new THREE.Euler(0, -Math.PI / 2, 0),
  top: new THREE.Euler(-Math.PI / 2, 0, 0),
  bottom: new THREE.Euler(Math.PI / 2, 0, 0),
};

const FACES: DiceFace[] = [
  { id: 'front-question', kind: 'truth', label: 'Pregunta', icon: '?', axis: 'front' },
  { id: 'right-question', kind: 'truth', label: 'Pregunta', icon: '?', axis: 'right' },
  { id: 'top-question', kind: 'truth', label: 'Pregunta', icon: '?', axis: 'top' },
  { id: 'back-dare', kind: 'dare', label: 'Reto', icon: '!', axis: 'back' },
  { id: 'left-dare', kind: 'dare', label: 'Reto', icon: '!', axis: 'left' },
  { id: 'bottom-dare', kind: 'dare', label: 'Reto', icon: '!', axis: 'bottom' },
];

export function DiceRoller({ result, isMyTurn, onRoll, phase, currentPlayerName }: DiceRollerProps) {
  const isRolling = phase === 'rolling-dice';
  const hasResult =
    phase === 'dice-result' ||
    phase === 'dealing-card' ||
    phase === 'showing-card' ||
    phase === 'card-complete';
  const canRoll = isMyTurn && !isRolling && !hasResult;

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-7">
      <button
        type="button"
        disabled={!canRoll}
        onClick={onRoll}
        className="relative h-[260px] w-[260px] cursor-pointer rounded-2xl transition-transform hover:enabled:-translate-y-1 disabled:cursor-default"
        aria-label="Tirar dado"
      >
        <PromptDiceCanvas result={result} isRolling={isRolling} hasResult={hasResult} />
      </button>

      <div className="min-h-[72px] text-center">
        {isRolling && (
          <p className="text-surface-300 font-semibold text-sm animate-pulse">
            {isMyTurn ? 'Estas tirando el dado...' : `${currentPlayerName} esta tirando el dado...`}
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

export function PromptDiceCanvas({
  result,
  isRolling,
  hasResult,
}: {
  result: DiceResult;
  isRolling: boolean;
  hasResult: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const diceRef = useRef<THREE.Group | null>(null);
  const rollRef = useRef<RollState | null>(null);
  const idleRef = useRef(true);
  const lastRollKeyRef = useRef('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(4.3, 4, 6.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);
    scene.add(new THREE.AmbientLight(0xffffff, 1.08));

    const dice = createPromptDiceModel();
    dice.rotation.copy(getIdleRotation());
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
          rollRef.current = null;
        }
      } else if (idleRef.current) {
        dice.rotation.x += Math.sin(now / 850) * 0.0008;
        dice.rotation.y += 0.0022;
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

  useEffect(() => {
    const dice = diceRef.current;
    if (!dice) return;

    if (!result && !hasResult && !isRolling) {
      idleRef.current = true;
      lastRollKeyRef.current = '';
      return;
    }

    if (!isRolling || !result) return;

    const rollKey = `${result}-${performance.now()}`;
    lastRollKeyRef.current = rollKey;
    idleRef.current = false;

    const landing = getLandingRotation(result);
    const extraTurns = 4 + randomInt(2);
    rollRef.current = {
      startedAt: performance.now(),
      duration: 1900,
      from: dice.rotation.clone(),
      to: new THREE.Euler(
        landing.x + Math.PI * 2 * extraTurns,
        landing.y + Math.PI * 2 * (extraTurns + 1),
        landing.z + Math.PI * 2 * extraTurns
      ),
      final: landing,
    };
  }, [hasResult, isRolling, result]);

  return (
    <div className="absolute inset-0 overflow-hidden rounded-[1.25rem] bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.14),transparent_48%),linear-gradient(180deg,rgba(108,92,231,0.10),rgba(8,8,11,0.12))]">
      <canvas ref={canvasRef} className="h-full w-full" data-testid="prompt-dice-canvas" />
      <div className="pointer-events-none absolute inset-x-12 bottom-9 h-10 rounded-full bg-black/35 blur-xl" />
    </div>
  );
}

function createPromptDiceModel() {
  const group = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x11121a,
    roughness: 0.38,
    metalness: 0.08,
  });
  const body = new THREE.Mesh(new RoundedBoxGeometry(FACE_SIZE, FACE_SIZE, FACE_SIZE, 10, 0.22), bodyMaterial);
  group.add(body);

  const planeGeometry = new THREE.PlaneGeometry(FACE_PLANE_SIZE, FACE_PLANE_SIZE);
  FACES.forEach((face) => {
    const faceGroup = new THREE.Group();
    faceGroup.rotation.copy(FACE_ROTATIONS[face.axis]);

    const material = new THREE.MeshStandardMaterial({
      map: createFaceTexture(face),
      roughness: 0.42,
      metalness: 0.02,
      transparent: false,
    });
    const panel = new THREE.Mesh(planeGeometry, material);
    panel.position.z = HALF_FACE + 0.018;
    faceGroup.add(panel);
    group.add(faceGroup);
  });

  return group;
}

function createFaceTexture(face: DiceFace) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const gradient = ctx.createLinearGradient(0, 0, 768, 768);
  if (face.kind === 'truth') {
    gradient.addColorStop(0, '#59adff');
    gradient.addColorStop(0.52, '#1d6af5');
    gradient.addColorStop(1, '#1845b6');
  } else {
    gradient.addColorStop(0, '#ff637c');
    gradient.addColorStop(0.52, '#ed1141');
    gradient.addColorStop(1, '#8d0f32');
  }

  ctx.fillStyle = gradient;
  roundRect(ctx, 0, 0, 768, 768, 92);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 18;
  roundRect(ctx, 44, 44, 680, 680, 72);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 250, 188, 268, 268, 62);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 8;
  roundRect(ctx, 250, 188, 268, 268, 62);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 220px Arial, sans-serif';
  ctx.fillText(face.icon, 384, 324);

  ctx.font = '900 86px Arial, sans-serif';
  ctx.letterSpacing = '2px';
  ctx.fillText(face.label.toUpperCase(), 384, 562);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function getIdleRotation() {
  return new THREE.Euler(-0.22, 0.34, -0.04);
}

function getLandingRotation(result: Exclude<DiceResult, null>) {
  const truthFaces = [FACES[0], FACES[1], FACES[2]];
  const dareFaces = [FACES[3], FACES[4], FACES[5]];
  const faces = result === 'truth' ? truthFaces : dareFaces;
  const face = randomArrayItem(faces);
  const leanX = -0.22;
  const leanY = 0.34;
  const leanZ = -0.04;

  const rotations: Record<FaceAxis, THREE.Euler> = {
    front: new THREE.Euler(leanX, leanY, leanZ),
    right: new THREE.Euler(leanX, -Math.PI / 2 + leanY, leanZ),
    top: new THREE.Euler(Math.PI / 2 + leanX, leanY, leanZ),
    bottom: new THREE.Euler(-Math.PI / 2 + leanX, leanY, leanZ),
    left: new THREE.Euler(leanX, Math.PI / 2 + leanY, leanZ),
    back: new THREE.Euler(leanX, Math.PI + leanY, leanZ),
  };

  return rotations[face.axis];
}

function easeOutCubic(value: number) {
  return 1 - Math.pow(1 - value, 3);
}

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => {
      material.map?.dispose();
      material.dispose();
    });
  });
}
