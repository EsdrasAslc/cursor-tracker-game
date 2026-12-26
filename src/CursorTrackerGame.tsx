import { useMemo, useState } from 'react';
import type { ActiveTab, CursorTrackerGameProps } from './types/game';
import { STAGES } from './data/stages';
import { useGameData } from './hooks/useGameData';
import { useSound } from './hooks/useSound';
import { AppHeader } from './components/layout/AppHeader';
import { ChildSelectorModal } from './components/child/ChildSelectorModal';
import { StageGrid } from './components/stages/StageGrid';
import { GameArena } from './components/game/GameArena';
import { StatsDashboard } from './components/stats/StatsDashboard';

/**
 * Root embeddable component for the Cursor Tracker Game subproject.
 * Can be rendered standalone or mounted inside a larger educational platform.
 */
export function CursorTrackerGame({
  storageAdapter,
  onAttemptComplete,
  onChildChange,
  initialChild,
  className = '',
}: CursorTrackerGameProps) {
  const {
    childrenList,
    attempts,
    activeChild,
    childSummaries,
    classrooms,
    selectChild,
    createChild,
    deleteChild,
    recordAttempt,
    getBestAttemptForStage,
    getAttemptsCountForStage,
  } = useGameData({
    storageAdapter,
    initialChild,
    onAttemptComplete,
    onChildChange,
  });

  const { muted, toggleMute } = useSound();

  const [activeTab, setActiveTab] = useState<ActiveTab>('stages');
  const [currentStageId, setCurrentStageId] = useState<number>(1);
  const [childModalOpen, setChildModalOpen] = useState<boolean>(!activeChild);

  const currentStage = useMemo(
    () => STAGES.find((s) => s.id === currentStageId) ?? STAGES[0],
    [currentStageId]
  );

  const activeChildSummary = useMemo(
    () => childSummaries.find((s) => s.child.id === activeChild?.id) ?? null,
    [childSummaries, activeChild]
  );

  const handleSelectStage = (stageId: number) => {
    setCurrentStageId(stageId);
    if (!activeChild) {
      setChildModalOpen(true);
    }
    setActiveTab('play');
  };

  return (
    <div
      className={`min-h-screen bg-gradient-to-b from-sky-50 via-indigo-50/40 to-emerald-50/40 flex flex-col ${className}`}
    >
      <AppHeader
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'play' && !activeChild) {
            setChildModalOpen(true);
          }
          setActiveTab(tab);
        }}
        activeChild={activeChild}
        activeChildStars={activeChildSummary?.totalStars ?? 0}
        onOpenChildSelector={() => setChildModalOpen(true)}
        muted={muted}
        onToggleMute={toggleMute}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {activeTab === 'stages' && (
          <StageGrid
            stages={STAGES}
            activeChild={activeChild}
            currentStageId={currentStageId}
            getBestAttempt={(stageId) =>
              getBestAttemptForStage(activeChild?.id ?? null, stageId)
            }
            getAttemptsCount={(stageId) =>
              getAttemptsCountForStage(activeChild?.id ?? null, stageId)
            }
            onSelectStage={handleSelectStage}
            onOpenChildSelector={() => setChildModalOpen(true)}
          />
        )}

        {activeTab === 'play' && (
          <GameArena
            stage={currentStage}
            totalStages={STAGES.length}
            activeChild={activeChild}
            allAttempts={attempts}
            onRecordAttempt={recordAttempt}
            onSelectStage={(id) => setCurrentStageId(id)}
            onBackToStages={() => setActiveTab('stages')}
            onOpenChildSelector={() => setChildModalOpen(true)}
            onOpenStats={() => setActiveTab('stats')}
          />
        )}

        {activeTab === 'stats' && (
          <StatsDashboard
            childrenList={childrenList}
            attempts={attempts}
            classrooms={classrooms}
            activeChild={activeChild}
            onGoPlay={() => setActiveTab('stages')}
            onOpenChildSelector={() => setChildModalOpen(true)}
          />
        )}
      </main>

      <ChildSelectorModal
        open={childModalOpen}
        onClose={() => {
          if (activeChild) setChildModalOpen(false);
        }}
        closeable={Boolean(activeChild)}
        childSummaries={childSummaries}
        activeChildId={activeChild?.id ?? null}
        classrooms={classrooms}
        onSelectChild={selectChild}
        onCreateChild={createChild}
        onDeleteChild={deleteChild}
      />
    </div>
  );
}
