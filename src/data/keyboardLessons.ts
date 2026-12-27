import type { FingerZone, KeyboardLesson, QwertyKeyDef } from '../types/keyboard';

export interface FingerZoneMeta {
  label: string;
  hand: 'Mão Esquerda' | 'Mão Direita' | 'Polegares';
  bgClass: string;
  borderClass: string;
  textClass: string;
  dotClass: string;
}

export const FINGER_ZONE_META: Record<FingerZone, FingerZoneMeta> = {
  'left-pinky': {
    label: 'Mindinho Esq.',
    hand: 'Mão Esquerda',
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-300',
    textClass: 'text-rose-700',
    dotClass: 'bg-rose-400',
  },
  'left-ring': {
    label: 'Anelar Esq.',
    hand: 'Mão Esquerda',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-300',
    textClass: 'text-amber-700',
    dotClass: 'bg-amber-400',
  },
  'left-middle': {
    label: 'Médio Esq.',
    hand: 'Mão Esquerda',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-300',
    textClass: 'text-emerald-700',
    dotClass: 'bg-emerald-400',
  },
  'left-index': {
    label: 'Indicador Esq.',
    hand: 'Mão Esquerda',
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-300',
    textClass: 'text-sky-700',
    dotClass: 'bg-sky-400',
  },
  'right-index': {
    label: 'Indicador Dir.',
    hand: 'Mão Direita',
    bgClass: 'bg-indigo-50',
    borderClass: 'border-indigo-300',
    textClass: 'text-indigo-700',
    dotClass: 'bg-indigo-400',
  },
  'right-middle': {
    label: 'Médio Dir.',
    hand: 'Mão Direita',
    bgClass: 'bg-violet-50',
    borderClass: 'border-violet-300',
    textClass: 'text-violet-700',
    dotClass: 'bg-violet-400',
  },
  'right-ring': {
    label: 'Anelar Dir.',
    hand: 'Mão Direita',
    bgClass: 'bg-fuchsia-50',
    borderClass: 'border-fuchsia-300',
    textClass: 'text-fuchsia-700',
    dotClass: 'bg-fuchsia-400',
  },
  'right-pinky': {
    label: 'Mindinho Dir.',
    hand: 'Mão Direita',
    bgClass: 'bg-pink-50',
    borderClass: 'border-pink-300',
    textClass: 'text-pink-700',
    dotClass: 'bg-pink-400',
  },
  thumb: {
    label: 'Polegar',
    hand: 'Polegares',
    bgClass: 'bg-teal-50',
    borderClass: 'border-teal-300',
    textClass: 'text-teal-700',
    dotClass: 'bg-teal-400',
  },
};

/**
 * Standard ABNT2 / PT-BR QWERTY letter rows + Space bar.
 */
export const QWERTY_ROWS: QwertyKeyDef[][] = [
  [
    { key: 'Q', label: 'Q', row: 0, finger: 'left-pinky' },
    { key: 'W', label: 'W', row: 0, finger: 'left-ring' },
    { key: 'E', label: 'E', row: 0, finger: 'left-middle' },
    { key: 'R', label: 'R', row: 0, finger: 'left-index' },
    { key: 'T', label: 'T', row: 0, finger: 'left-index' },
    { key: 'Y', label: 'Y', row: 0, finger: 'right-index' },
    { key: 'U', label: 'U', row: 0, finger: 'right-index' },
    { key: 'I', label: 'I', row: 0, finger: 'right-middle' },
    { key: 'O', label: 'O', row: 0, finger: 'right-ring' },
    { key: 'P', label: 'P', row: 0, finger: 'right-pinky' },
  ],
  [
    { key: 'A', label: 'A', row: 1, finger: 'left-pinky' },
    { key: 'S', label: 'S', row: 1, finger: 'left-ring' },
    { key: 'D', label: 'D', row: 1, finger: 'left-middle' },
    { key: 'F', label: 'F', row: 1, finger: 'left-index', isHomeBump: true },
    { key: 'G', label: 'G', row: 1, finger: 'left-index' },
    { key: 'H', label: 'H', row: 1, finger: 'right-index' },
    { key: 'J', label: 'J', row: 1, finger: 'right-index', isHomeBump: true },
    { key: 'K', label: 'K', row: 1, finger: 'right-middle' },
    { key: 'L', label: 'L', row: 1, finger: 'right-ring' },
    { key: 'Ç', label: 'Ç', row: 1, finger: 'right-pinky' },
  ],
  [
    { key: 'Z', label: 'Z', row: 2, finger: 'left-pinky' },
    { key: 'X', label: 'X', row: 2, finger: 'left-ring' },
    { key: 'C', label: 'C', row: 2, finger: 'left-middle' },
    { key: 'V', label: 'V', row: 2, finger: 'left-index' },
    { key: 'B', label: 'B', row: 2, finger: 'left-index' },
    { key: 'N', label: 'N', row: 2, finger: 'right-index' },
    { key: 'M', label: 'M', row: 2, finger: 'right-index' },
  ],
  [{ key: ' ', label: 'ESPAÇO', row: 3, finger: 'thumb', width: 'space' }],
];

export const QWERTY_KEY_MAP: Record<string, QwertyKeyDef> = Object.fromEntries(
  QWERTY_ROWS.flat().map((def) => [def.key, def])
);

export const ROW_NAMES: Record<0 | 1 | 2 | 3, string> = {
  0: 'Fileira de Cima (QWERTY)',
  1: 'Fileira do Meio (ASDF • Guia)',
  2: 'Fileira de Baixo (ZXCV)',
  3: 'Barra de Espaço',
};

export const KEYBOARD_LESSONS: KeyboardLesson[] = [
  {
    id: 'home-row-intro',
    order: 1,
    title: 'Fileira Guia: A S D F J K L',
    subtitle: 'Onde os dedos descansam no teclado',
    description:
      'Sinta os relevos nas teclas F e J e encontre cada letra da fileira do meio.',
    type: 'keys',
    difficulty: 'iniciante',
    emoji: '🏠',
    gradient: 'from-sky-500 to-indigo-500',
    focusKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ç'],
    items: [
      { text: 'F', emoji: '👆', hint: 'Sinta o relevo na tecla F (mão esquerda)' },
      { text: 'J', emoji: '👆', hint: 'Sinta o relevo na tecla J (mão direita)' },
      { text: 'F', emoji: '✨', hint: 'Mais uma vez a tecla guia F' },
      { text: 'J', emoji: '✨', hint: 'Mais uma vez a tecla guia J' },
      { text: 'A', emoji: '🅰️', hint: 'Começo da fileira do meio' },
      { text: 'S', emoji: '🐍', hint: 'Ao lado da letra A' },
      { text: 'D', emoji: '🎲', hint: 'Entre S e F' },
      { text: 'G', emoji: '🐱', hint: 'Logo depois do F' },
      { text: 'H', emoji: '🚁', hint: 'Antes da tecla J' },
      { text: 'K', emoji: '🥝', hint: 'Logo depois do J' },
      { text: 'L', emoji: '🦁', hint: 'Quase no fim da fileira' },
      { text: 'Ç', emoji: '🎀', hint: 'No final da fileira do meio' },
    ],
  },
  {
    id: 'top-row-qwerty',
    order: 2,
    title: 'Fileira QWERTY (Cima)',
    subtitle: 'Conheça as letras que dão nome ao teclado',
    description:
      'Explore a fileira superior da esquerda para a direita: Q W E R T Y U I O P.',
    type: 'keys',
    difficulty: 'iniciante',
    emoji: '☁️',
    gradient: 'from-violet-500 to-purple-500',
    focusKeys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    items: [
      { text: 'Q', emoji: '🧀', hint: 'Primeira letra do QWERTY' },
      { text: 'W', emoji: '🌊', hint: 'Logo ao lado do Q' },
      { text: 'E', emoji: '⭐', hint: 'Vogal E na fileira de cima' },
      { text: 'R', emoji: '🐭', hint: 'R de rato' },
      { text: 'T', emoji: '🐢', hint: 'T de tartaruga' },
      { text: 'Y', emoji: '🪀', hint: 'No meio da fileira de cima' },
      { text: 'U', emoji: '🍇', hint: 'Vogal U de uva' },
      { text: 'I', emoji: '🏝️', hint: 'Vogal I de ilha' },
      { text: 'O', emoji: '🥚', hint: 'Vogal O de ovo' },
      { text: 'P', emoji: '🦆', hint: 'Última letra da fileira de cima' },
    ],
  },
  {
    id: 'bottom-row-zxcv',
    order: 3,
    title: 'Fileira de Baixo: Z X C V B N M',
    subtitle: 'Complete o mapa das letras no teclado',
    description:
      'Encontre rapidamente as sete letras da fileira inferior.',
    type: 'keys',
    difficulty: 'iniciante',
    emoji: '🌱',
    gradient: 'from-emerald-500 to-teal-500',
    focusKeys: ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
    items: [
      { text: 'Z', emoji: '🦓', hint: 'Primeira tecla da fileira de baixo' },
      { text: 'X', emoji: '☕', hint: 'X de xícara' },
      { text: 'C', emoji: '🏠', hint: 'C de casa' },
      { text: 'V', emoji: '🐄', hint: 'V de vaca' },
      { text: 'B', emoji: '⚽', hint: 'No centro da fileira de baixo' },
      { text: 'N', emoji: '☁️', hint: 'N de nuvem' },
      { text: 'M', emoji: '🐒', hint: 'Última letra da fileira de baixo' },
      { text: 'C', emoji: '🎯', hint: 'Encontre o C novamente' },
      { text: 'B', emoji: '🎈', hint: 'Encontre o B novamente' },
      { text: 'M', emoji: '🦋', hint: 'Encontre o M novamente' },
    ],
  },
  {
    id: 'vowels-hunt',
    order: 4,
    title: 'Caça às Vogais (A E I O U)',
    subtitle: 'As letras mais usadas na escrita',
    description:
      'Note que o A fica no meio e E, I, O, U ficam na fileira de cima!',
    type: 'keys',
    difficulty: 'iniciante',
    emoji: '🌈',
    gradient: 'from-amber-400 to-orange-500',
    focusKeys: ['A', 'E', 'I', 'O', 'U'],
    items: [
      { text: 'A', emoji: '🐝', hint: 'A fica na fileira do meio' },
      { text: 'E', emoji: '🐘', hint: 'E fica na fileira de cima' },
      { text: 'I', emoji: '🦎', hint: 'I fica na fileira de cima' },
      { text: 'O', emoji: '🐑', hint: 'O fica ao lado do I' },
      { text: 'U', emoji: '🐻', hint: 'U fica antes do I' },
      { text: 'A', emoji: '🍍', hint: 'A de abacaxi' },
      { text: 'O', emoji: '👀', hint: 'O de olho' },
      { text: 'E', emoji: '🌟', hint: 'E de estrela' },
      { text: 'U', emoji: '🍇', hint: 'U de uva' },
      { text: 'I', emoji: '🌈', hint: 'I de arco-íris' },
    ],
  },
  {
    id: 'first-syllables',
    order: 5,
    title: 'Primeiras Sílabas',
    subtitle: 'Junte consoantes e vogais no teclado',
    description:
      'Digite combinações curtas de 2 e 3 letras para ganhar ritmo na escrita.',
    type: 'syllables',
    difficulty: 'basico',
    emoji: '🧩',
    gradient: 'from-fuchsia-500 to-pink-500',
    focusKeys: ['B', 'C', 'D', 'F', 'L', 'M', 'P', 'S', 'A', 'E', 'I', 'O', 'U'],
    items: [
      { text: 'BA', emoji: '🎈', hint: 'B + A' },
      { text: 'BO', emoji: '⚽', hint: 'B + O' },
      { text: 'CA', emoji: '🏠', hint: 'C + A' },
      { text: 'DA', emoji: '🎲', hint: 'D + A' },
      { text: 'FA', emoji: '🧚', hint: 'F + A' },
      { text: 'LA', emoji: '🎀', hint: 'L + A' },
      { text: 'MA', emoji: '🧳', hint: 'M + A' },
      { text: 'PA', emoji: '🦆', hint: 'P + A' },
      { text: 'SOL', emoji: '☀️', hint: 'Três letras: S O L' },
      { text: 'LUA', emoji: '🌙', hint: 'Três letras: L U A' },
    ],
  },
  {
    id: 'magic-words',
    order: 6,
    title: 'Palavras Mágicas',
    subtitle: 'Escreva palavras curtas com figuras',
    description:
      'Observe a figura e digite cada letra na ordem correta para formar a palavra.',
    type: 'words',
    difficulty: 'basico',
    emoji: '📖',
    gradient: 'from-cyan-500 to-blue-600',
    focusKeys: [],
    items: [
      { text: 'CASA', emoji: '🏠', hint: 'Lugar onde moramos' },
      { text: 'BOLA', emoji: '⚽', hint: 'Brinquedo redondo' },
      { text: 'GATO', emoji: '🐱', hint: 'Bichinho que faz miau' },
      { text: 'PATO', emoji: '🦆', hint: 'Ave que nada no lago' },
      { text: 'SAPO', emoji: '🐸', hint: 'Pula bem alto' },
      { text: 'PIPA', emoji: '🪁', hint: 'Voa lá no céu' },
      { text: 'FLOR', emoji: '🌸', hint: 'Cresce no jardim' },
      { text: 'LAÇO', emoji: '🎀', hint: 'Atenção à tecla Ç!' },
    ],
  },
  {
    id: 'short-phrases',
    order: 7,
    title: 'Minhas Primeiras Frases',
    subtitle: 'Pratique palavras usando a barra de espaço',
    description:
      'Combine letras e use o polegar na barra de ESPAÇO entre as palavras.',
    type: 'phrases',
    difficulty: 'pratica',
    emoji: '✍️',
    gradient: 'from-indigo-600 to-violet-600',
    focusKeys: [' '],
    items: [
      { text: 'O SOL', emoji: '☀️', hint: 'Use ESPAÇO entre O e SOL' },
      { text: 'A LUA', emoji: '🌙', hint: 'Use ESPAÇO entre A e LUA' },
      { text: 'GATO FOFO', emoji: '🐱', hint: 'Duas palavras com ESPAÇO' },
      { text: 'BOLA AZUL', emoji: '🔵', hint: 'Duas palavras com ESPAÇO' },
      { text: 'EU AMO LER', emoji: '📚', hint: 'Três palavras curtas!' },
    ],
  },
];

export const KEYBOARD_MINIGAME_META: Record<
  string,
  { title: string; emoji: string; type: string }
> = {
  'minigame-rain': {
    title: 'Chuva de Letras',
    emoji: '🌧️',
    type: 'minigame',
  },
  'minigame-train': {
    title: 'Trem das Palavras',
    emoji: '🚂',
    type: 'minigame',
  },
};

export function getKeyboardActivityLabel(lessonId: string): {
  emoji: string;
  title: string;
  type: string;
} {
  const lesson = KEYBOARD_LESSONS.find((l) => l.id === lessonId);
  if (lesson) {
    return {
      emoji: lesson.emoji,
      title: `Lição ${lesson.order}: ${lesson.title}`,
      type: lesson.type,
    };
  }
  const minigame = KEYBOARD_MINIGAME_META[lessonId];
  if (minigame) return minigame;
  return { emoji: '⌨️', title: lessonId, type: 'outro' };
}

/**
 * Normalizes a pressed keyboard event key to our uppercase ABNT2 character set.
 */
export function normalizeKeyboardKey(rawKey: string): string | null {
  if (rawKey === ' ') return ' ';
  if (rawKey.length !== 1) return null;
  const upper = rawKey.toLocaleUpperCase('pt-BR');
  if (QWERTY_KEY_MAP[upper]) return upper;
  return null;
}
