import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import type { GameMode, GamePhase, LiveGameMetrics, StageDefinition } from '../../types/game';
import { DifficultyBadge } from '../stages/DifficultyBadge';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { ModeSwitcher } from './ModeSwitcher';
import { StarCoachTip } from './StarCoachTip';

interface GameHudProps {
  stage: StageDefinition;
  totalStages: number;
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  phase: GamePhase;
  isDragging?: boolean;
  metrics: LiveGameMetrics;
  onReset: () => void;
  onOpenStory: () => void;
  onBackToStages: () => void;
  onPrevStage: () => void;
  onNextStage: () => void;
}

export function GameHud({
  stage,
  totalStages,
  mode,
  onModeChange,
  phase,
  isDragging = false,
  metrics,
  onReset,
  onOpenStory,
  onBackToStages,
  onPrevStage,
  onNextStage,
}: GameHudProps) {
  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/80 shadow-sm p-3.5 sm:p-4 space-y-3">
      {/* Top Row: Stage Title & Compact Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={onBackToStages}
            icon={<ArrowLeft className="w-4 h-4" />}
          >
            Fases
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase text-indigo-600">
                Fase {stage.id} de {totalStages}
              </span>
              <DifficultyBadge difficulty={stage.difficulty} />
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-800 leading-tight truncate">
              {stage.mascotEmoji} {stage.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <ModeSwitcher mode={mode} onChange={onModeChange} variant="compact" />
          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenStory}
            title="Ver a história desta fase"
            icon={<BookOpen className="w-4 h-4 text-indigo-600" />}
          >
            <span className="hidden sm:inline">História</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onPrevStage}
            disabled={stage.id <= 1}
            aria-label="Fase anterior"
            icon={<ChevronLeft className="w-4 h-4" />}
          >
            <span className="hidden md:inline">Anterior</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onReset}
            icon={<RotateCcw className="w-4 h-4" />}
          >
            Reiniciar
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onNextStage}
            disabled={stage.id >= totalStages}
            aria-label="Próxima fase"
            icon={<ChevronRight className="w-4 h-4" />}
          >
            <span className="hidden md:inline">Próxima</span>
          </Button>
        </div>
      </div>

      {/* Bottom Row: Clean Visual Progress + Friendly 3-Star Coach Tip */}
      <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center gap-2.5" aria-label="Progresso na trilha">
          <span className="text-base leading-none select-none" aria-hidden="true">
            {stage.mascotEmoji}
          </span>
          <ProgressBar
            value={metrics.progress * 100}
            colorClass="bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500"
            heightClass="h-2.5"
          />
          <span className="text-base leading-none select-none" aria-hidden="true">
            {stage.goalEmoji}
          </span>
        </div>

        <StarCoachTip
          mode={mode}
          phase={phase}
          isDragging={isDragging}
          metrics={metrics}
          mascotName={stage.mascotName}
          goalEmoji={stage.goalEmoji}
        />
      </div>
    </div>
  );
}
