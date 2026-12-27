export { CursorTrackerGame } from './CursorTrackerGame';
export { KeyboardModule } from './components/keyboard/KeyboardModule';
export { STAGES, AVATAR_OPTIONS } from './data/stages';
export { KEYBOARD_LESSONS, QWERTY_ROWS } from './data/keyboardLessons';
export { STORY_CHAPTERS, STAGE_STORIES, getStageStory, getChapterForStage } from './data/stories';
export { LocalStorageAdapter, defaultStorageAdapter, buildCsvReport } from './services/storageService';
export { buildKeyboardCsvReport } from './services/keyboardStorage';
export type {
  ActiveTab,
  AttemptRecord,
  ChildProfile,
  CursorTrackerGameProps,
  CutsceneSlide,
  GameMode,
  GamePhase,
  InputDevice,
  LiveGameMetrics,
  Point,
  StageDefinition,
  StageDifficulty,
  StageStory,
  StorageAdapter,
  StorageData,
  StoryChapter,
} from './types/game';
export type {
  FingerZone,
  KeyboardAttemptRecord,
  KeyboardDifficulty,
  KeyboardExerciseType,
  KeyboardLesson,
  KeyboardPromptItem,
  QwertyKeyDef,
} from './types/keyboard';
