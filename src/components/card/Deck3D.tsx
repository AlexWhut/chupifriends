import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type DeckTone = 'truth' | 'dare';

interface Deck3DProps {
  tone: DeckTone;
  title: string;
  subtitle: string;
  count: number;
}

const CARD_WIDTH = 2.15;
const CARD_HEIGHT = 3.1;
const CARD_DEPTH = 0.035;
const PULLED_CARD_NAME = 'pulled-card';
const STACK_CARD_NAME = 'stack-card';

export function Deck3D({ tone, title, subtitle, count }: Deck3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(3.4, 4.1, 6.4);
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
    scene.add(new THREE.AmbientLight(0xffffff, 1.05));

    const deck = createDeckModel(tone, title, subtitle, count);
    const stackCards = deck.children.filter((child) => child.name === STACK_CARD_NAME);
    const pulledCard = deck.getObjectByName(PULLED_CARD_NAME);
    scene.add(deck);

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
      const time = now * 0.001;
      deck.rotation.z = -0.08 + Math.sin(time * 1.55) * 0.045 + Math.sin(time * 2.9) * 0.01;
      deck.rotation.x = -0.86 + Math.sin(time * 1.25) * 0.034;
      deck.rotation.y = 0.1 + Math.cos(time * 1.05) * 0.055;
      deck.position.x = Math.cos(time * 1.1) * 0.035;
      deck.position.y = Math.sin(time * 1.7) * 0.075;

      stackCards.forEach((card, index) => {
        const baseZ = card.userData.baseRotationZ as number;
        card.rotation.z = baseZ + Math.sin(time * 2.2 + index * 0.55) * 0.004;
      });

      if (pulledCard) {
        const basePosition = pulledCard.userData.basePosition as THREE.Vector3;
        const baseRotationZ = pulledCard.userData.baseRotationZ as number;
        pulledCard.position.x = basePosition.x + Math.sin(time * 1.9) * 0.08;
        pulledCard.position.y = basePosition.y + Math.cos(time * 1.65) * 0.065;
        pulledCard.rotation.x = Math.sin(time * 1.7) * 0.025;
        pulledCard.rotation.z = baseRotationZ + Math.sin(time * 2.1) * 0.045;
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
    };
  }, [count, subtitle, title, tone]);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(circle_at_50%_36%,rgba(255,255,255,0.12),transparent_45%),linear-gradient(180deg,rgba(8,8,11,0.02),rgba(8,8,11,0.28))]">
      <canvas ref={canvasRef} className="h-full w-full" data-testid={`deck-3d-${tone}`} />
      <div className="pointer-events-none absolute inset-x-10 bottom-8 h-9 rounded-full bg-black/35 blur-xl" />
    </div>
  );
}

function createDeckModel(tone: DeckTone, title: string, subtitle: string, count: number) {
  const group = new THREE.Group();
  group.rotation.set(-0.86, 0.1, -0.08);

  const visibleCards = Math.max(5, Math.min(13, Math.ceil(count / 10)));
  const cardGeometry = new RoundedBoxGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH, 5, 0.08);
  const edgeMaterial = new THREE.MeshStandardMaterial({
    color: tone === 'truth' ? 0x0d2348 : 0x3b0715,
    roughness: 0.5,
    metalness: 0.02,
  });
  const topTexture = createCardTexture(tone, title, subtitle, count, false);
  const backTexture = createCardTexture(tone, title, subtitle, count, true);
  const topMaterial = new THREE.MeshStandardMaterial({
    map: topTexture,
    roughness: 0.44,
    metalness: 0.02,
  });
  const backMaterial = new THREE.MeshStandardMaterial({
    map: backTexture,
    roughness: 0.5,
    metalness: 0.01,
  });

  for (let index = 0; index < visibleCards; index += 1) {
    const isTop = index === visibleCards - 1;
    const card = new THREE.Mesh(cardGeometry, [
      edgeMaterial,
      edgeMaterial,
      edgeMaterial,
      edgeMaterial,
      isTop ? topMaterial : backMaterial,
      backMaterial,
    ]);
    card.name = STACK_CARD_NAME;
    card.position.set(
      (index - visibleCards / 2) * 0.012,
      (index - visibleCards / 2) * 0.008,
      index * 0.038
    );
    card.rotation.z = (index - visibleCards / 2) * 0.006;
    card.userData.baseRotationZ = card.rotation.z;
    group.add(card);
  }

  const pulledCard = new THREE.Mesh(cardGeometry, [
    edgeMaterial,
    edgeMaterial,
    edgeMaterial,
    edgeMaterial,
    topMaterial,
    backMaterial,
  ]);
  pulledCard.name = PULLED_CARD_NAME;
  pulledCard.position.set(0.42, 0.34, visibleCards * 0.038 + 0.04);
  pulledCard.rotation.z = 0.12;
  pulledCard.userData.basePosition = pulledCard.position.clone();
  pulledCard.userData.baseRotationZ = pulledCard.rotation.z;
  group.add(pulledCard);

  return group;
}

function createCardTexture(
  tone: DeckTone,
  title: string,
  subtitle: string,
  count: number,
  isBack: boolean
) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1088;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const gradient = ctx.createLinearGradient(0, 0, 768, 1088);
  if (tone === 'truth') {
    gradient.addColorStop(0, '#59adff');
    gradient.addColorStop(0.48, '#1d6af5');
    gradient.addColorStop(1, '#1845b6');
  } else {
    gradient.addColorStop(0, '#ff637c');
    gradient.addColorStop(0.48, '#ed1141');
    gradient.addColorStop(1, '#8d0f32');
  }

  ctx.fillStyle = gradient;
  roundRect(ctx, 0, 0, 768, 1088, 72);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.lineWidth = 18;
  roundRect(ctx, 42, 42, 684, 1004, 54);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, 110, 160, 548, 720, 42);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (isBack) {
    ctx.font = '900 112px Arial, sans-serif';
    ctx.fillText('CF', 384, 480);
    ctx.font = '900 42px Arial, sans-serif';
    ctx.fillText(tone === 'truth' ? 'PREGUNTAS' : 'RETOS', 384, 610);
  } else {
    ctx.font = '900 58px Arial, sans-serif';
    ctx.fillText(subtitle.toUpperCase(), 384, 190);
    ctx.font = '900 96px Arial, sans-serif';
    ctx.fillText(title.toUpperCase(), 384, 465);
    ctx.font = '900 170px Arial, sans-serif';
    ctx.fillText(tone === 'truth' ? '?' : '!', 384, 655);
    ctx.font = '900 54px Arial, sans-serif';
    ctx.fillText(String(count), 384, 860);
  }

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
