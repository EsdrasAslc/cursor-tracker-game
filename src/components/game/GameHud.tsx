import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  RotateCcw,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import type { LiveGameMetrics, StageDefinition } from '../../types/game';
import { formatDuration } from '../../engine/metricsCalculator';
import { DifficultyBadge } from '../stages/DifficultyBadge';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';

interface GameHudProps {
  stage: StageDefinition;
  totalStages: number;
  metrics: LiveGameMetrics;
  onReset: () => void;
  onBackToStages: () => void;
  onPrevStage: () => void;
  onNextStage: () => void;
}

export function GameHud({
  stage,
  totalStages,
  metrics,
  onReset,
  onBackToStages,
  onPrevStage,
  onNextStage,
}: GameHudProps) {
  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/80 shadow-sm p-4 space-y-3">
      {/* Top Row: Stage Title & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={onBackToStages}
            icon={<ArrowLeft className="w-4 h-4" />}
          >
            Fases
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase text-indigo-600">
                Fase {stage.id} de {totalStages}
              </span>
              <DifficultyBadge difficulty={stage.difficulty} />
              <span className="text-xs font-bold text-slate-400 hidden sm:inline">
                · {stage.skillFocus}
              </span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-800 leading-tight">
              {stage.mascotEmoji} {stage.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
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

      {/* Bottom Row: Live Telemetry */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-center pt-2 border-t border-slate-100">
        <div className="col-span-2 sm:col-span-2">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 mb-1">
            <span>Progresso na Trilha</span>
            <span>{Math.round(metrics.progress * 100)}%</span>
          </div>
          <ProgressBar
            value={metrics.progress * 100}
            colorClass="bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500"
            heightClass="h-2.5"
          />
        </div>

        <div className="flex items-center gap-2 bg-emerald-50/80 border border-emerald-200/70 rounded-2xl px-3 py-1.5">
          <Crosshair className="w-4 h-4 text-emerald-600 shrink-0" />
          <div className="leading-tight">
            <div className="text-[10px] font-bold text-emerald-700 uppercase">Precisão</div>
            <div className="text-sm font-extrabold text-emerald-900 tabular-nums">
              {metrics.accuracy}%
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-sky-50/80 border border-sky-200/70 rounded-2xl px-3 py-1.5">
          <Clock className="w-4 h-4 text-sky-600 shrink-0" />
          <div className="leading-tight">
            <div className="text-[10px] font-bold text-sky-700 uppercase">Tempo</div>
            <div className="text-sm font-extrabold text-sky-900 tabular-nums">
              {formatDuration(metrics.elapsedMs)}
            </div>
          </div>
        </div>

        <div
          className={`flex items-center gap-2 rounded-2xl px-3 py-1.5 border ${
            metrics.offTrackCount > 0
              ? 'bg-amber-50 border-amber-200'
              : 'bg-violet-50/80 border-violet-200/70'
          }`}
        >
          {metrics.offTrackCount > 0 ? (
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          ) : (
            <Sparkles className="w-4 h-4 text-violet-600 shrink-0" />
          )}
          <div className="leading-tight">
            <div className="text-[10px] font-bold text-slate-600 uppercase">Saídas</div>
            <div className="text-sm font-extrabold text-slate-800 tabular-nums">
              {metrics.offTrackCount}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
