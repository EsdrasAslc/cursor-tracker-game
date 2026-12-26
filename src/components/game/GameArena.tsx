import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AttemptRecord,
  ChildProfile,
  GameMode,
  InputDevice,
  StageDefinition,
} from '../../types/game';
import { getChapterForStage, getStageStory } from '../../data/stories';
import {
  useCursorTracker,
  type CompletedRunResult,
} from '../../hooks/useCursorTracker';
import { computeAttemptDelta, type AttemptDelta } from '../../engine/metricsCalculator';
import { GameHud } from './GameHud';
import { TutorialOverlay } from './TutorialOverlay';
import { TrackCanvas } from './TrackCanvas';
import { StageResultModal } from './StageResultModal';
import { StoryCutscene } from './StoryCutscene';

interface GameArenaProps {
  stage: StageDefinition;
  totalStages: number;
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  inputDevice: InputDevice;
  activeChild: ChildProfile | null;
  allAttempts: AttemptRecord[];
  onRecordAttempt: (input: Omit<AttemptRecord, 'id' | 'timestamp'>) => AttemptRecord | null;
  onSelectStage: (stageId: number) => void;
  onBackToStages: () => void;
  onOpenChildSelector: () => void;
  onOpenStats: () => void;
}

export function GameArena({
  stage,
  totalStages,
  mode,
  onModeChange,
  inputDevice,
  activeChild,
  allAttempts,
  onRecordAttempt,
  onSelectStage,
  onBackToStages,
  onOpenChildSelector,
  onOpenStats,
}: GameArenaProps) {
  const [lastResult, setLastResult] = useState<CompletedRunResult | null>(null);
  const [lastDelta, setLastDelta] = useState<AttemptDelta | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [cutsceneMode, setCutsceneMode] = useState<'none' | 'intro' | 'finale'>('none');
  const seenStagesRef = useRef<Set<number>>(new Set());

  const story = getStageStory(stage.id);
  const chapter = getChapterForStage(stage.id);

  // Automatically show the stage's story cutscene the first time it's entered this session
  useEffect(() => {
    if (!seenStagesRef.current.has(stage.id)) {
      seenStagesRef.current.add(stage.id);
      setCutsceneMode('intro');
    } else {
      setCutsceneMode('none');
    }
  }, [stage.id]);

  const handleComplete = useCallback(
    (result: CompletedRunResult) => {
      setLastResult(result);
      if (activeChild) {
        const saved = onRecordAttempt({
          childId: activeChild.id,
          stageId: stage.id,
          mode,
          inputDevice,
          durationMs: result.durationMs,
          accuracy: result.accuracy,
          smoothness: result.smoothness,
          score: result.score,
          offTrackCount: result.offTrackCount,
          stars: result.stars,
        });
        if (saved) {
          setLastDelta(computeAttemptDelta(saved, [...allAttempts, saved]));
        }
      } else {
        setLastDelta(null);
      }
      setShowModal(true);
    },
    [activeChild, allAttempts, inputDevice, mode, onRecordAttempt, stage.id]
  );

  const {
    phase,
    isDragging,
    mascotPoint,
    currentIndex,
    metrics,
    userTrail,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    reset,
  } = useCursorTracker({
    stage,
    mode,
    onComplete: handleComplete,
  });

  const handleReplay = () => {
    setShowModal(false);
    reset();
  };

  const handleGoToStage = (nextId: number) => {
    setShowModal(false);
    onSelectStage(nextId);
  };

  return (
    <section className="space-y-3.5">
      <GameHud
        stage={stage}
        totalStages={totalStages}
        mode={mode}
        onModeChange={(nextMode) => {
          setShowModal(false);
          onModeChange(nextMode);
        }}
        phase={phase}
        isDragging={isDragging}
        metrics={metrics}
        onReset={handleReplay}
        onOpenStory={() => setCutsceneMode('intro')}
        onBackToStages={onBackToStages}
        onPrevStage={() => handleGoToStage(Math.max(1, stage.id - 1))}
        onNextStage={() => handleGoToStage(Math.min(totalStages, stage.id + 1))}
      />

      <TutorialOverlay stage={stage} mode={mode} phase={phase} progress={metrics.progress} />

      <TrackCanvas
        stage={stage}
        mode={mode}
        phase={phase}
        isDragging={isDragging}
        currentIndex={currentIndex}
        mascotPoint={mascotPoint}
        userTrail={userTrail}
        metrics={metrics}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />

      <StageResultModal
        open={showModal}
        stage={stage}
        mode={mode}
        inputDevice={inputDevice}
        victoryStory={story.victoryMessage}
        hasFinale={Boolean(story.finaleSlides?.length)}
        hasNextStage={stage.id < totalStages}
        child={activeChild}
        result={lastResult}
        delta={lastDelta}
        onReplay={handleReplay}
        onNextStage={() => handleGoToStage(Math.min(totalStages, stage.id + 1))}
        onOpenFinale={() => {
          setShowModal(false);
          setCutsceneMode('finale');
        }}
        onSwitchChild={() => {
          setShowModal(false);
          reset();
          onOpenChildSelector();
        }}
        onViewStats={() => {
          setShowModal(false);
          onOpenStats();
        }}
      />

      <StoryCutscene
        open={cutsceneMode !== 'none'}
        stage={stage}
        chapter={chapter}
        slides={
          cutsceneMode === 'finale' && story.finaleSlides
            ? story.finaleSlides
            : story.introSlides
        }
        childName={activeChild?.name}
        isFinale={cutsceneMode === 'finale'}
        ctaLabel={cutsceneMode === 'finale' ? 'Ver Estatísticas!' : 'Vamos Jogar!'}
        onFinish={() => {
          const wasFinale = cutsceneMode === 'finale';
          setCutsceneMode('none');
          if (wasFinale) {
            onOpenStats();
          }
        }}
      />
    </section>
  );
}
