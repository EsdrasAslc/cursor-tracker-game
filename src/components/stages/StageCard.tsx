import { Play, RotateCcw } from 'lucide-react';
import type { AttemptRecord, StageDefinition } from '../../types/game';
import { ARENA_HEIGHT, ARENA_WIDTH, pointsToSvgPath } from '../../engine/pathMath';
import { DifficultyBadge } from './DifficultyBadge';
import { StarRating } from '../ui/StarRating';

interface StageCardProps {
  stage: StageDefinition;
  bestAttempt: AttemptRecord | null;
  attemptsCount: number;
  isCurrent: boolean;
  onSelect: (stageId: number) => void;
}

export function StageCard({
  stage,
  bestAttempt,
  attemptsCount,
  isCurrent,
  onSelect,
}: StageCardProps) {
  const pathD = pointsToSvgPath(stage.points);
  const start = stage.points[0];
  const end = stage.points[stage.points.length - 1];

  return (
    <div
      onClick={() => onSelect(stage.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(stage.id);
        }
      }}
      className={`group relative flex flex-col bg-white rounded-3xl border-2 overflow-hidden transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:shadow-xl ${
        isCurrent
          ? 'border-indigo-400 shadow-lg shadow-indigo-100 ring-2 ring-indigo-200'
          : 'border-slate-200/90 shadow-sm hover:border-indigo-300'
      }`}
    >
      {/* Mini Path Preview */}
      <div
        className="relative h-32 w-full overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${stage.theme.skyFrom}, ${stage.theme.skyTo})`,
        }}
      >
        <svg
          viewBox={`0 0 ${ARENA_WIDTH} ${ARENA_HEIGHT}`}
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d={pathD}
            fill="none"
            stroke={stage.theme.trackOuter}
            strokeWidth={stage.trackWidth * 1.1}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.75}
          />
          <path
            d={pathD}
            fill="none"
            stroke={stage.theme.progressStroke}
            strokeWidth={10}
            strokeDasharray="16 14"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={start.x} cy={start.y} r={28} fill="#22c55e" stroke="#ffffff" strokeWidth={8} />
          <circle cx={end.x} cy={end.y} r={28} fill="#f59e0b" stroke="#ffffff" strokeWidth={8} />
        </svg>

        {/* Top badges */}
        <div className="absolute top-2.5 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-white/90 text-slate-800 shadow-sm">
            Fase {stage.id}
          </span>
          <DifficultyBadge difficulty={stage.difficulty} />
        </div>

        <div className="absolute bottom-2 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-xl shadow-sm text-lg">
          <span>{stage.mascotEmoji}</span>
          <span className="text-xs text-slate-400 font-bold">→</span>
          <span>{stage.goalEmoji}</span>
        </div>
      </div>

      {/* Info Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-base text-slate-800 group-hover:text-indigo-600 transition-colors">
            {stage.title}
          </h3>
          <p className="text-xs font-semibold text-slate-500 mt-0.5 line-clamp-2">
            {stage.subtitle}
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
            <span>🎯</span>
            <span>{stage.skillFocus}</span>
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <StarRating stars={bestAttempt?.stars ?? 0} size="sm" />
            <span className="text-[11px] font-bold text-slate-400 mt-0.5">
              {attemptsCount > 0
                ? `${attemptsCount} ${attemptsCount === 1 ? 'jogada' : 'jogadas'} · ${bestAttempt?.accuracy}%`
                : 'Ainda não jogada'}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
              bestAttempt
                ? 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-500 group-hover:text-white'
                : 'bg-indigo-600 text-white group-hover:bg-indigo-500'
            }`}
          >
            {bestAttempt ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rejogar</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Jogar</span>
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
