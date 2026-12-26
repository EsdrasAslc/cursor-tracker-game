export { CursorTrackerGame } from './CursorTrackerGame';
export { STAGES, AVATAR_OPTIONS } from './data/stages';
export { STORY_CHAPTERS, STAGE_STORIES, getStageStory, getChapterForStage } from './data/stories';
export { LocalStorageAdapter, defaultStorageAdapter, buildCsvReport } from './services/storageService';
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
