import { Sparkles, Users } from 'lucide-react';
import type { AttemptRecord, ChildProfile, StageDefinition } from '../../types/game';
import { StageCard } from './StageCard';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';

interface StageGridProps {
  stages: StageDefinition[];
  activeChild: ChildProfile | null;
  currentStageId: number;
  getBestAttempt: (stageId: number) => AttemptRecord | null;
  getAttemptsCount: (stageId: number) => number;
  onSelectStage: (stageId: number) => void;
  onOpenChildSelector: () => void;
}

export function StageGrid({
  stages,
  activeChild,
  currentStageId,
  getBestAttempt,
  getAttemptsCount,
  onSelectStage,
  onOpenChildSelector,
}: StageGridProps) {
  const completedCount = stages.filter((s) => getBestAttempt(s.id) !== null).length;
  const totalStars = stages.reduce((acc, s) => acc + (getBestAttempt(s.id)?.stars ?? 0), 0);
  const progressPercent = Math.round((completedCount / stages.length) * 100);

  return (
    <section className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200/60">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Jornada de Alfabetização Digital</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold">
              {activeChild
                ? `Olá, ${activeChild.name}! Escolha uma trilha!`
                : 'Escolha uma criança para começar a aventura!'}
            </h2>
            <p className="text-sm text-indigo-100 max-w-xl">
              São 10 fases lúdicas que evoluem passo a passo — do traçado reto no tutorial até
              espirais, labirintos e constelações. Você pode rejogar qualquer fase quantas vezes quiser!
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <Button
              variant="warning"
              onClick={onOpenChildSelector}
              icon={<Users className="w-4 h-4" />}
            >
              {activeChild ? 'Trocar / Nova Criança' : 'Selecionar Criança'}
            </Button>
            {activeChild && (
              <span className="text-xs font-bold text-indigo-100">
                ⭐ {totalStars} de {stages.length * 3} estrelas conquistadas
              </span>
            )}
          </div>
        </div>

        {activeChild && (
          <div className="mt-5 bg-white/15 backdrop-blur-sm rounded-2xl p-3.5">
            <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
              <span>Progresso na Jornada ({completedCount} de {stages.length} fases)</span>
              <span>{progressPercent}%</span>
            </div>
            <ProgressBar
              value={progressPercent}
              colorClass="bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300"
              heightClass="h-3"
            />
          </div>
        )}
      </div>

      {/* Stage Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {stages.map((stage) => (
          <StageCard
            key={stage.id}
            stage={stage}
            bestAttempt={getBestAttempt(stage.id)}
            attemptsCount={getAttemptsCount(stage.id)}
            isCurrent={stage.id === currentStageId}
            onSelect={onSelectStage}
          />
        ))}
      </div>
    </section>
  );
}
