import type { Point, StageDefinition } from '../types/game';
import {
  buildRoundedPolyline,
  resamplePath,
  sampleQuadraticBezier,
} from '../engine/pathMath';

function generateSineWave(): Point[] {
  const raw: Point[] = [];
  const startX = 100;
  const endX = 700;
  const steps = 140;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (endX - startX) * t;
    const y = 240 - Math.sin(t * Math.PI * 3) * 105;
    raw.push({ x, y });
  }
  return resamplePath(raw, 5);
}

function generateDoubleRainbow(): Point[] {
  const firstArch = sampleQuadraticBezier(
    { x: 95, y: 375 },
    { x: 245, y: -65 },
    { x: 400, y: 360 },
    60
  );
  const secondArch = sampleQuadraticBezier(
    { x: 400, y: 360 },
    { x: 555, y: -65 },
    { x: 705, y: 375 },
    60
  );
  return resamplePath([...firstArch, ...secondArch.slice(1)], 5);
}

function generateSpiral(): Point[] {
  const raw: Point[] = [];
  const cx = 400;
  const cy = 242;
  const totalSteps = 220;
  const startAngle = Math.PI; // Start on the left
  const turns = 1.85;
  const startRadius = 175;
  const endRadius = 26;

  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = startAngle + t * turns * Math.PI * 2;
    const radius = startRadius - (startRadius - endRadius) * t;
    raw.push({
      x: cx + Math.cos(angle) * radius * 1.18,
      y: cy + Math.sin(angle) * radius * 0.94,
    });
  }
  return resamplePath(raw, 5);
}

function generateFigureEight(): Point[] {
  const raw: Point[] = [];
  const cx = 400;
  const cy = 240;
  const rx = 275;
  const ry = 140;
  const steps = 220;
  // Sweep almost a complete lemniscate, stopping cleanly before overlapping start
  const tStart = -Math.PI / 2;
  const tEnd = (Math.PI * 3) / 2 - 0.34;

  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const t = tStart + (tEnd - tStart) * frac;
    raw.push({
      x: cx + rx * Math.sin(t),
      y: cy + ry * Math.sin(2 * t),
    });
  }
  return resamplePath(raw, 5);
}

export const STAGES: StageDefinition[] = [
  {
    id: 1,
    slug: 'ponte-da-formiguinha',
    title: 'A Ponte da Formiguinha',
    subtitle: 'Tutorial: guie a formiguinha em linha reta até a maçã!',
    skillFocus: 'Movimento Horizontal',
    difficulty: 'tutorial',
    trackWidth: 74,
    mascotEmoji: '🐜',
    goalEmoji: '🍎',
    mascotName: 'Formiguinha',
    isTutorial: true,
    tutorialSteps: [
      {
        title: '1. Encoste na Estrela Verde',
        description:
          'Mova o mouse até o círculo verde onde está a formiguinha. Não precisa clicar, é só encostar!',
        targetProgress: 0,
      },
      {
        title: '2. Siga pela Ponte Iluminada',
        description:
          'Deslize o mouse bem devagarinho seguindo a linha pontilhada, tentando não sair da ponte.',
        targetProgress: 0.5,
      },
      {
        title: '3. Chegue até a Maçã!',
        description:
          'Quando a formiguinha alcançar a maçã no final da ponte, você completa a fase e ganha estrelas!',
        targetProgress: 1,
      },
    ],
    theme: {
      skyFrom: '#e0f7fa',
      skyTo: '#dcfce7',
      trackOuter: '#86efac',
      trackInner: '#ffffff',
      trackFill: '#f0fdf4',
      progressStroke: '#22c55e',
      accentHex: '#16a34a',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-700',
    },
    decorations: [
      { emoji: '☀️', x: 92, y: 74, size: 42, animate: 'float' },
      { emoji: '☁️', x: 280, y: 82, size: 38, animate: 'float', opacity: 0.85 },
      { emoji: '☁️', x: 610, y: 76, size: 42, animate: 'float', opacity: 0.85 },
      { emoji: '🌼', x: 185, y: 392, size: 30, animate: 'wiggle' },
      { emoji: '🌷', x: 405, y: 400, size: 32, animate: 'wiggle' },
      { emoji: '🍄', x: 615, y: 390, size: 30, animate: 'none' },
    ],
    points: resamplePath(
      [
        { x: 110, y: 240 },
        { x: 690, y: 240 },
      ],
      5
    ),
    checkpointFractions: [0.33, 0.66],
  },
  {
    id: 2,
    slug: 'elevador-do-balao',
    title: 'O Elevador do Balão',
    subtitle: 'Suba até as nuvens e desça suavemente até o castelo!',
    skillFocus: 'Subir e Descer',
    difficulty: 'facil',
    trackWidth: 66,
    mascotEmoji: '🎈',
    goalEmoji: '🏰',
    mascotName: 'Balãozinho',
    theme: {
      skyFrom: '#e0f2fe',
      skyTo: '#fae8ff',
      trackOuter: '#93c5fd',
      trackInner: '#ffffff',
      trackFill: '#eff6ff',
      progressStroke: '#3b82f6',
      accentHex: '#2563eb',
      badgeBg: 'bg-sky-100',
      badgeText: 'text-sky-700',
    },
    decorations: [
      { emoji: '☁️', x: 105, y: 120, size: 40, animate: 'float' },
      { emoji: '🌤️', x: 400, y: 245, size: 48, animate: 'float' },
      { emoji: '🐦', x: 690, y: 125, size: 32, animate: 'wiggle' },
      { emoji: '🌳', x: 115, y: 398, size: 36, animate: 'none' },
      { emoji: '🌳', x: 695, y: 398, size: 36, animate: 'none' },
    ],
    points: buildRoundedPolyline(
      [
        { x: 225, y: 390 },
        { x: 225, y: 105 },
        { x: 575, y: 105 },
        { x: 575, y: 390 },
      ],
      34
    ),
    checkpointFractions: [0.3, 0.5, 0.72],
  },
  {
    id: 3,
    slug: 'escadinha-do-sapo',
    title: 'A Escadinha do Sapo',
    subtitle: 'Ajude o sapinho a subir os degraus de vitória-régia no lago.',
    skillFocus: 'Cantos e Degraus',
    difficulty: 'facil',
    trackWidth: 60,
    mascotEmoji: '🐸',
    goalEmoji: '👑',
    mascotName: 'Sapinho',
    theme: {
      skyFrom: '#ccfbf1',
      skyTo: '#dcfce7',
      trackOuter: '#5eead4',
      trackInner: '#ffffff',
      trackFill: '#f0fdfa',
      progressStroke: '#0d9488',
      accentHex: '#0f766e',
      badgeBg: 'bg-teal-100',
      badgeText: 'text-teal-700',
    },
    decorations: [
      { emoji: '🪷', x: 120, y: 130, size: 36, animate: 'float' },
      { emoji: '🪷', x: 660, y: 365, size: 38, animate: 'float' },
      { emoji: '🦆', x: 290, y: 115, size: 34, animate: 'wiggle' },
      { emoji: '🌿', x: 540, y: 395, size: 34, animate: 'none' },
      { emoji: '💧', x: 430, y: 370, size: 26, animate: 'float', opacity: 0.7 },
    ],
    points: buildRoundedPolyline(
      [
        { x: 100, y: 385 },
        { x: 245, y: 385 },
        { x: 245, y: 292 },
        { x: 390, y: 292 },
        { x: 390, y: 198 },
        { x: 535, y: 198 },
        { x: 535, y: 105 },
        { x: 695, y: 105 },
      ],
      22
    ),
    checkpointFractions: [0.25, 0.5, 0.75],
  },
  {
    id: 4,
    slug: 'ondas-do-peixinho',
    title: 'As Ondas do Peixinho',
    subtitle: 'Nade pelas ondas suaves do mar até encontrar o cristal brilhante!',
    skillFocus: 'Curvas Suaves',
    difficulty: 'facil',
    trackWidth: 56,
    mascotEmoji: '🐠',
    goalEmoji: '💎',
    mascotName: 'Peixinho',
    theme: {
      skyFrom: '#cffafe',
      skyTo: '#dbeafe',
      trackOuter: '#38bdf8',
      trackInner: '#ffffff',
      trackFill: '#f0f9ff',
      progressStroke: '#0284c7',
      accentHex: '#0369a1',
      badgeBg: 'bg-cyan-100',
      badgeText: 'text-cyan-700',
    },
    decorations: [
      { emoji: '🫧', x: 145, y: 100, size: 32, animate: 'float' },
      { emoji: '🫧', x: 475, y: 95, size: 28, animate: 'float' },
      { emoji: '🐙', x: 660, y: 92, size: 38, animate: 'wiggle' },
      { emoji: '🪸', x: 135, y: 405, size: 36, animate: 'none' },
      { emoji: '🐚', x: 395, y: 412, size: 30, animate: 'none' },
      { emoji: '🦀', x: 650, y: 405, size: 32, animate: 'wiggle' },
    ],
    points: generateSineWave(),
    checkpointFractions: [0.25, 0.5, 0.75],
  },
  {
    id: 5,
    slug: 'arco-iris-da-borboleta',
    title: 'O Arco-Íris da Borboleta',
    subtitle: 'Voe por dois arcos gigantes pelo jardim até o girassol!',
    skillFocus: 'Arcos Amplos',
    difficulty: 'medio',
    trackWidth: 52,
    mascotEmoji: '🦋',
    goalEmoji: '🌻',
    mascotName: 'Borboleta',
    theme: {
      skyFrom: '#fef3c7',
      skyTo: '#fce7f3',
      trackOuter: '#f472b6',
      trackInner: '#ffffff',
      trackFill: '#fdf2f8',
      progressStroke: '#db2777',
      accentHex: '#be185d',
      badgeBg: 'bg-pink-100',
      badgeText: 'text-pink-700',
    },
    decorations: [
      { emoji: '🌈', x: 400, y: 95, size: 46, animate: 'float' },
      { emoji: '🌸', x: 245, y: 315, size: 34, animate: 'wiggle' },
      { emoji: '🌺', x: 555, y: 315, size: 34, animate: 'wiggle' },
      { emoji: '🐝', x: 115, y: 135, size: 28, animate: 'float' },
      { emoji: '🐝', x: 685, y: 135, size: 28, animate: 'float' },
    ],
    points: generateDoubleRainbow(),
    checkpointFractions: [0.25, 0.5, 0.75],
  },
  {
    id: 6,
    slug: 'zigue-zague-do-foguete',
    title: 'O Zigue-Zague do Foguete',
    subtitle: 'Desvie dos meteoros fazendo diagonais precisas até a Lua!',
    skillFocus: 'Diagonais e Zigue-Zague',
    difficulty: 'medio',
    trackWidth: 48,
    mascotEmoji: '🚀',
    goalEmoji: '🌙',
    mascotName: 'Foguetinho',
    theme: {
      skyFrom: '#1e1b4b',
      skyTo: '#312e81',
      trackOuter: '#a78bfa',
      trackInner: '#1e1b4b',
      trackFill: '#312e81',
      progressStroke: '#fbbf24',
      accentHex: '#f59e0b',
      badgeBg: 'bg-indigo-100',
      badgeText: 'text-indigo-700',
      isDark: true,
    },
    decorations: [
      { emoji: '🪐', x: 115, y: 120, size: 42, animate: 'float' },
      { emoji: '☄️', x: 340, y: 100, size: 32, animate: 'wiggle' },
      { emoji: '✨', x: 220, y: 375, size: 26, animate: 'float' },
      { emoji: '🛸', x: 460, y: 380, size: 36, animate: 'float' },
      { emoji: '⭐', x: 690, y: 365, size: 28, animate: 'wiggle' },
    ],
    points: buildRoundedPolyline(
      [
        { x: 100, y: 375 },
        { x: 220, y: 115 },
        { x: 340, y: 375 },
        { x: 460, y: 115 },
        { x: 580, y: 375 },
        { x: 700, y: 125 },
      ],
      18
    ),
    checkpointFractions: [0.2, 0.4, 0.6, 0.8],
  },
  {
    id: 7,
    slug: 'caracol-magico',
    title: 'O Caracol Mágico',
    subtitle: 'Siga a espiral colorida girando com calma até o cogumelo central!',
    skillFocus: 'Movimento em Espiral',
    difficulty: 'medio',
    trackWidth: 44,
    mascotEmoji: '🐌',
    goalEmoji: '🍄',
    mascotName: 'Caracol',
    theme: {
      skyFrom: '#fef9c3',
      skyTo: '#dcfce7',
      trackOuter: '#fb923c',
      trackInner: '#ffffff',
      trackFill: '#fff7ed',
      progressStroke: '#ea580c',
      accentHex: '#c2410c',
      badgeBg: 'bg-orange-100',
      badgeText: 'text-orange-700',
    },
    decorations: [
      { emoji: '🍃', x: 90, y: 95, size: 34, animate: 'float' },
      { emoji: '🐞', x: 705, y: 98, size: 32, animate: 'wiggle' },
      { emoji: '🌱', x: 95, y: 395, size: 34, animate: 'none' },
      { emoji: '🌼', x: 705, y: 395, size: 34, animate: 'wiggle' },
    ],
    points: generateSpiral(),
    checkpointFractions: [0.25, 0.5, 0.75],
  },
  {
    id: 8,
    slug: 'montanha-russa-do-oito',
    title: 'A Montanha-Russa do Oito',
    subtitle: 'Complete o grande laço em forma de 8 sem descarrilar o trenzinho!',
    skillFocus: 'Traçado em Oito (360°)',
    difficulty: 'dificil',
    trackWidth: 42,
    mascotEmoji: '🚂',
    goalEmoji: '🎪',
    mascotName: 'Trenzinho',
    theme: {
      skyFrom: '#ffedd5',
      skyTo: '#fef3c7',
      trackOuter: '#f87171',
      trackInner: '#ffffff',
      trackFill: '#fef2f2',
      progressStroke: '#ef4444',
      accentHex: '#dc2626',
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-700',
    },
    decorations: [
      { emoji: '🎡', x: 100, y: 90, size: 42, animate: 'float' },
      { emoji: '🍿', x: 700, y: 90, size: 34, animate: 'wiggle' },
      { emoji: '🎈', x: 400, y: 74, size: 34, animate: 'float' },
      { emoji: '🎟️', x: 400, y: 416, size: 32, animate: 'wiggle' },
    ],
    points: generateFigureEight(),
    checkpointFractions: [0.25, 0.5, 0.75],
  },
  {
    id: 9,
    slug: 'labirinto-do-tesouro',
    title: 'O Labirinto do Tesouro',
    subtitle: 'Conduza a bússola pelos corredores estreitos sem tocar nas paredes!',
    skillFocus: 'Precisão em Corredores',
    difficulty: 'dificil',
    trackWidth: 38,
    mascotEmoji: '🧭',
    goalEmoji: '🏆',
    mascotName: 'Bússola',
    theme: {
      skyFrom: '#fef3c7',
      skyTo: '#fde68a',
      trackOuter: '#d97706',
      trackInner: '#fffbeb',
      trackFill: '#fef3c7',
      progressStroke: '#b45309',
      accentHex: '#92400e',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-800',
    },
    decorations: [
      { emoji: '🗺️', x: 88, y: 248, size: 38, animate: 'wiggle' },
      { emoji: '🌴', x: 748, y: 150, size: 34, animate: 'none' },
      { emoji: '🦜', x: 748, y: 348, size: 32, animate: 'wiggle' },
      { emoji: '💰', x: 52, y: 395, size: 28, animate: 'float' },
    ],
    points: buildRoundedPolyline(
      [
        { x: 100, y: 92 },
        { x: 690, y: 92 },
        { x: 690, y: 192 },
        { x: 185, y: 192 },
        { x: 185, y: 294 },
        { x: 690, y: 294 },
        { x: 690, y: 395 },
        { x: 120, y: 395 },
      ],
      16
    ),
    checkpointFractions: [0.2, 0.4, 0.6, 0.8],
  },
  {
    id: 10,
    slug: 'grande-constelacao',
    title: 'A Grande Constelação',
    subtitle: 'Desafio Final: ligue todas as estrelas do céu com máxima precisão!',
    skillFocus: 'Maestria Total do Mouse',
    difficulty: 'desafio',
    trackWidth: 34,
    mascotEmoji: '🌠',
    goalEmoji: '🌟',
    mascotName: 'Estrelinha',
    theme: {
      skyFrom: '#0f172a',
      skyTo: '#3b0764',
      trackOuter: '#c084fc',
      trackInner: '#1e1b4b',
      trackFill: '#2e1065',
      progressStroke: '#38bdf8',
      accentHex: '#7c3aed',
      badgeBg: 'bg-purple-100',
      badgeText: 'text-purple-700',
      isDark: true,
    },
    decorations: [
      { emoji: '✨', x: 92, y: 92, size: 28, animate: 'float' },
      { emoji: '🪐', x: 706, y: 255, size: 38, animate: 'float' },
      { emoji: '🌙', x: 250, y: 84, size: 30, animate: 'wiggle' },
      { emoji: '✨', x: 560, y: 86, size: 26, animate: 'float' },
      { emoji: '🌌', x: 120, y: 230, size: 32, animate: 'float', opacity: 0.85 },
      { emoji: '✨', x: 205, y: 410, size: 26, animate: 'float' },
    ],
    points: buildRoundedPolyline(
      [
        { x: 110, y: 375 },
        { x: 225, y: 195 },
        { x: 400, y: 86 },
        { x: 575, y: 195 },
        { x: 690, y: 112 },
        { x: 625, y: 280 },
        { x: 690, y: 396 },
        { x: 495, y: 345 },
        { x: 400, y: 416 },
        { x: 305, y: 345 },
        { x: 400, y: 232 },
      ],
      14
    ),
    checkpointFractions: [0.18, 0.36, 0.54, 0.72, 0.88],
  },
];

export const AVATAR_OPTIONS = [
  { emoji: '🦊', color: '#fb923c' },
  { emoji: '🐼', color: '#64748b' },
  { emoji: '🦁', color: '#f59e0b' },
  { emoji: '🐰', color: '#ec4899' },
  { emoji: '🐸', color: '#22c55e' },
  { emoji: '🦄', color: '#a855f7' },
  { emoji: '🐙', color: '#06b6d4' },
  { emoji: '🦖', color: '#10b981' },
  { emoji: '🐶', color: '#eab308' },
  { emoji: '🐱', color: '#f43f5e' },
];
