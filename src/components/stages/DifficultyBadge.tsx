import type { StageDifficulty } from '../../types/game';

const DIFFICULTY_META: Record<
  StageDifficulty,
  { label: string; classes: string }
> = {
  tutorial: {
    label: 'Tutorial',
    classes: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
  facil: {
    label: 'Fácil',
    classes: 'bg-sky-100 text-sky-700 border-sky-200',
  },
  medio: {
    label: 'Médio',
    classes: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  dificil: {
    label: 'Difícil',
    classes: 'bg-rose-100 text-rose-700 border-rose-200',
  },
  desafio: {
    label: 'Desafio Final',
    classes: 'bg-purple-100 text-purple-700 border-purple-200',
  },
};

interface DifficultyBadgeProps {
  difficulty: StageDifficulty;
}

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  const meta = DIFFICULTY_META[difficulty];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
}
