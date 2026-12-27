export interface Point {
  x: number;
  y: number;
}

export type StageDifficulty = 'tutorial' | 'facil' | 'medio' | 'dificil' | 'desafio';

export type GameMode = 'trace' | 'drag';

export type InputDevice = 'mouse' | 'touchpad';

export interface StageTheme {
  skyFrom: string;
  skyTo: string;
  trackOuter: string;
  trackInner: string;
  trackFill: string;
  progressStroke: string;
  accentHex: string;
  badgeBg: string;
  badgeText: string;
  isDark?: boolean;
}

export interface StageDecoration {
  emoji: string;
  x: number;
  y: number;
  size: number;
  animate?: 'float' | 'wiggle' | 'none';
  opacity?: number;
}

export interface TutorialStep {
  title: string;
  description: string;
  targetProgress: number; // 0..1 position to highlight
}

export interface StoryChapter {
  id: number;
  title: string;
  subtitle: string;
  emoji: string;
  stageIds: number[];
  bannerGradient: string;
}

export interface CutsceneSlide {
  speakerEmoji: string;
  speakerName: string;
  headline: string;
  text: string;
  sceneEmojis: string[];
  highlightEmoji?: string;
}

export interface StageStory {
  stageId: number;
  chapterId: number;
  introSlides: CutsceneSlide[];
  victoryMessage: string;
  /** Optional grand finale slides shown after completing the final stage */
  finaleSlides?: CutsceneSlide[];
}

export interface StageDefinition {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  skillFocus: string;
  difficulty: StageDifficulty;
  trackWidth: number;
  mascotEmoji: string;
  goalEmoji: string;
  mascotName: string;
  isTutorial?: boolean;
  tutorialSteps?: TutorialStep[];
  theme: StageTheme;
  decorations: StageDecoration[];
  /** Dense uniformly resampled path points in 800x480 logical space */
  points: Point[];
  /** Checkpoints expressed as fractions (0..1) along the path */
  checkpointFractions: number[];
}

export interface ChildProfile {
  id: string;
  name: string;
  classroom: string;
  avatarEmoji: string;
  avatarColor: string;
  createdAt: string;
}

export interface AttemptRecord {
  id: string;
  childId: string;
  stageId: number;
  mode: GameMode;
  inputDevice: InputDevice;
  timestamp: string;
  durationMs: number;
  accuracy: number; // 0..100
  smoothness: number; // 0..100
  score: number; // 0..100
  offTrackCount: number;
  stars: 1 | 2 | 3;
}

export interface TraceSample {
  x: number;
  y: number;
  t: number;
  onTrack: boolean;
  distanceFromCenter: number;
}

export type GamePhase = 'idle' | 'playing' | 'completed';

export interface LiveGameMetrics {
  progress: number; // 0..1
  elapsedMs: number;
  accuracy: number; // 0..100
  smoothness: number; // 0..100
  offTrackCount: number;
  isOffTrack: boolean;
  checkpointsReached: number;
}

export interface StorageData {
  children: ChildProfile[];
  attempts: AttemptRecord[];
  activeChildId: string | null;
}

/**
 * Adapter interface so the minigame can run standalone with localStorage
 * OR plug into a parent educational platform's API/state store.
 */
export interface StorageAdapter {
  load(): StorageData;
  save(data: StorageData): void;
}

export interface CursorTrackerGameProps {
  /** Optional custom persistence adapter for embedding inside a host platform */
  storageAdapter?: StorageAdapter;
  /** Optional callback invoked whenever a child finishes a stage */
  onAttemptComplete?: (attempt: AttemptRecord, child: ChildProfile) => void;
  /** Optional callback when active child changes */
  onChildChange?: (child: ChildProfile | null) => void;
  /** Optional pre-selected child from the host platform */
  initialChild?: ChildProfile;
  /** Optional initial minigame mode ('trace' or 'drag') */
  initialMode?: GameMode;
  /** Optional initial pointer device ('mouse' or 'touchpad') */
  initialInputDevice?: InputDevice;
  /** Optional extra wrapper classes */
  className?: string;
}

export type ActiveTab = 'stages' | 'play' | 'keyboard' | 'stats';
