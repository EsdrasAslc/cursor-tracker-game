import { useCallback, useState } from 'react';
import type { AttemptRecord, ChildProfile, StageDefinition } from '../../types/game';
import {
  useCursorTracker,
  type CompletedRunResult,
} from '../../hooks/useCursorTracker';
import { computeAttemptDelta, type AttemptDelta } from '../../engine/metricsCalculator';
import { GameHud } from './GameHud';
import { TutorialOverlay } from './TutorialOverlay';
import { TrackCanvas } from './TrackCanvas';
import { StageResultModal } from './StageResultModal';

interface GameArenaProps {
  stage: StageDefinition;
  totalStages: number;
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

  const handleComplete = useCallback(
    (result: CompletedRunResult) => {
      setLastResult(result);
      if (activeChild) {
        const saved = onRecordAttempt({
          childId: activeChild.id,
          stageId: stage.id,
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
    [activeChild, allAttempts, onRecordAttempt, stage.id]
  );

  const {
    phase,
    cursorPoint,
    currentIndex,
    metrics,
    userTrail,
    handlePointerPosition,
    reset,
  } = useCursorTracker({
    stage,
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
    <section className="space-y-4">
      <GameHud
        stage={stage}
        totalStages={totalStages}
        metrics={metrics}
        onReset={handleReplay}
        onBackToStages={onBackToStages}
        onPrevStage={() => handleGoToStage(Math.max(1, stage.id - 1))}
        onNextStage={() => handleGoToStage(Math.min(totalStages, stage.id + 1))}
      />

      <TutorialOverlay stage={stage} phase={phase} progress={metrics.progress} />

      <TrackCanvas
        stage={stage}
        phase={phase}
        currentIndex={currentIndex}
        cursorPoint={cursorPoint}
        userTrail={userTrail}
        metrics={metrics}
        onPointerPosition={handlePointerPosition}
      />

      {/* Helpful footer tip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500 px-1">
        <span>
          💡 Dica: Mova o mouse suavemente sem pressa — quanto mais perto da linha pontilhada, maior a precisão!
        </span>
        <span>Largura da trilha: {stage.trackWidth}px</span>
      </div>

      <StageResultModal
        open={showModal}
        stage={stage}
        hasNextStage={stage.id < totalStages}
        child={activeChild}
        result={lastResult}
        delta={lastDelta}
        onReplay={handleReplay}
        onNextStage={() => handleGoToStage(Math.min(totalStages, stage.id + 1))}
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
    </section>
  );
}
