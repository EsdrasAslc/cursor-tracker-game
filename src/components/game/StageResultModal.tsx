import {
  ArrowRight,
  BarChart3,
  BookOpen,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  ChildProfile,
  GameMode,
  InputDevice,
  StageDefinition,
} from '../../types/game';
import type { CompletedRunResult } from '../../hooks/useCursorTracker';
import type { AttemptDelta } from '../../engine/metricsCalculator';
import { formatDuration } from '../../engine/metricsCalculator';
import { Modal } from '../ui/Modal';
import { StarRating } from '../ui/StarRating';
import { Button } from '../ui/Button';
import { ConfettiBurst } from './ConfettiBurst';

interface StageResultModalProps {
  open: boolean;
  stage: StageDefinition;
  mode: GameMode;
  inputDevice: InputDevice;
  victoryStory?: string;
  hasFinale?: boolean;
  hasNextStage: boolean;
  child: ChildProfile | null;
  result: CompletedRunResult | null;
  delta: AttemptDelta | null;
  onReplay: () => void;
  onNextStage: () => void;
  onOpenFinale?: () => void;
  onSwitchChild: () => void;
  onViewStats: () => void;
}

export function StageResultModal({
  open,
  stage,
  mode,
  inputDevice,
  victoryStory,
  hasFinale = false,
  hasNextStage,
  child,
  result,
  delta,
  onReplay,
  onNextStage,
  onOpenFinale,
  onSwitchChild,
  onViewStats,
}: StageResultModalProps) {
  if (!result) return null;

  return (
    <Modal open={open} onClose={onReplay} maxWidthClass="max-w-lg" closeable={true}>
      <div className="relative text-center pt-2">
        <ConfettiBurst />

        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-100 to-yellow-200 border-4 border-white shadow-lg text-4xl mb-3 animate-pop-in">
          {stage.goalEmoji}
        </div>

        <div className="flex justify-center mb-2">
          <StarRating stars={result.stars} size="lg" animate />
        </div>

        <h3 className="text-2xl font-display font-bold text-slate-800">
          {result.feedbackTitle}
        </h3>
        {child && (
          <p className="text-xs font-extrabold text-indigo-600 mt-1">
            {child.avatarEmoji} {child.name} · Fase {stage.id}: {stage.title} ·{' '}
            {mode === 'drag' ? '✊ Pegar e Arrastar' : '🖱️ Apenas Traçado'} ·{' '}
            {inputDevice === 'touchpad' ? '💻 Touchpad' : '🖱️ Mouse'}
          </p>
        )}
        <p className="text-sm text-slate-600 mt-2 max-w-sm mx-auto">
          {result.feedbackMessage}
        </p>

        {victoryStory && (
          <div className="mt-3.5 bg-gradient-to-r from-indigo-50 via-violet-50 to-amber-50 border border-indigo-200/80 rounded-2xl p-3 text-left flex items-start gap-2.5">
            <span className="w-7 h-7 rounded-xl bg-white border border-indigo-200 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
            </span>
            <p className="text-xs sm:text-sm font-bold text-indigo-950 leading-snug">
              {victoryStory}
            </p>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5">
            <div className="text-[11px] font-bold text-emerald-700">Precisão</div>
            <div className="text-xl font-display font-bold text-emerald-900">
              {result.accuracy}%
            </div>
          </div>
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-2.5">
            <div className="text-[11px] font-bold text-indigo-700">Estabilidade</div>
            <div className="text-xl font-display font-bold text-indigo-900">
              {result.smoothness}%
            </div>
          </div>
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-2.5">
            <div className="text-[11px] font-bold text-sky-700">Tempo</div>
            <div className="text-xl font-display font-bold text-sky-900">
              {formatDuration(result.durationMs)}
            </div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-2.5">
            <div className="text-[11px] font-bold text-amber-700">Saídas</div>
            <div className="text-xl font-display font-bold text-amber-900">
              {result.offTrackCount}
            </div>
          </div>
        </div>

        {/* Comparison with previous attempt on the same stage */}
        {delta?.hasPrevious && (
          <div className="mt-4 bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-bold text-slate-700">
            <div className="text-[11px] uppercase tracking-wide text-slate-400 mb-1.5">
              Comparado com sua tentativa anterior nesta fase
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                  delta.accuracyDelta >= 0
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {delta.accuracyDelta >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                Precisão: {delta.accuracyDelta >= 0 ? `+${delta.accuracyDelta}%` : `${delta.accuracyDelta}%`}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                  delta.durationDeltaMs <= 0
                    ? 'bg-sky-100 text-sky-700'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                Tempo:{' '}
                {delta.durationDeltaMs <= 0
                  ? `${(delta.durationDeltaMs / 1000).toFixed(1)}s mais rápido`
                  : `+${(delta.durationDeltaMs / 1000).toFixed(1)}s`}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button
              variant="secondary"
              onClick={onReplay}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              Jogar Novamente
            </Button>
            {hasNextStage ? (
              <Button
                variant="success"
                onClick={onNextStage}
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Próxima Fase
              </Button>
            ) : hasFinale && onOpenFinale ? (
              <Button
                variant="warning"
                onClick={onOpenFinale}
                icon={<BookOpen className="w-4 h-4" />}
              >
                Ver Final da História!
              </Button>
            ) : (
              <Button
                variant="warning"
                onClick={onViewStats}
                icon={<BarChart3 className="w-4 h-4" />}
              >
                Ver Estatísticas Finais
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-slate-100">
            <Button
              variant="ghost"
              size="sm"
              onClick={onSwitchChild}
              icon={<Users className="w-4 h-4" />}
            >
              Nova Jogada (Outra Criança)
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewStats}
              icon={<BarChart3 className="w-4 h-4" />}
            >
              Estatísticas
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
