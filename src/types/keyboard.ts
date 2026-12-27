export type KeyboardExerciseType = 'keys' | 'syllables' | 'words' | 'phrases';

export type KeyboardDifficulty = 'iniciante' | 'basico' | 'pratica';

export type FingerZone =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky'
  | 'thumb';

export interface QwertyKeyDef {
  /** Normalized uppercase key label, e.g. 'A', 'Ç', ' ' */
  key: string;
  /** Display label on the keycap */
  label: string;
  /** Row index: 0 = top (QWERTY), 1 = home (ASDF), 2 = bottom (ZXCV), 3 = space */
  row: 0 | 1 | 2 | 3;
  /** Which finger is recommended for this key */
  finger: FingerZone;
  /** True for F and J tactile homing keys */
  isHomeBump?: boolean;
  /** Optional relative width multiplier */
  width?: 'normal' | 'wide' | 'space';
}

export interface KeyboardPromptItem {
  /** Exact uppercase text to type (e.g., "F", "BA", "GATO", "O SOL BRILHA") */
  text: string;
  /** Optional visual emoji cue */
  emoji?: string;
  /** Optional short hint shown above the prompt */
  hint?: string;
}

export interface KeyboardLesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  description: string;
  type: KeyboardExerciseType;
  difficulty: KeyboardDifficulty;
  emoji: string;
  /** Accent gradient classes for cards */
  gradient: string;
  /** Keys highlighted as the focus of this lesson */
  focusKeys: string[];
  /** Sequence of prompts in the lesson */
  items: KeyboardPromptItem[];
}

export interface KeyboardAttemptRecord {
  id: string;
  childId: string;
  lessonId: string;
  timestamp: string;
  durationMs: number;
  correctChars: number;
  mistakes: number;
  accuracy: number; // 0..100
  charsPerMinute: number;
  stars: 1 | 2 | 3;
  missedKeys: Record<string, number>;
}
