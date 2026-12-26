import { Compass, Hand, MousePointer2, Sparkles, Star, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import type { GameMode, GamePhase, LiveGameMetrics } from '../../types/game';

interface StarCoachTipProps {
  mode: GameMode;
  phase: GamePhase;
  isDragging?: boolean;
  metrics: LiveGameMetrics;
  mascotName: string;
  goalEmoji: string;
}

interface TipConfig {
  icon: ReactNode;
  badge: string;
  message: string;
  containerClass: string;
  iconBgClass: string;
  badgeClass: string;
  textClass: string;
}

function getTipConfig({
  mode,
  phase,
  isDragging = false,
  metrics,
  mascotName,
  goalEmoji,
}: StarCoachTipProps): TipConfig {
  const isDrag = mode === 'drag';

  if (phase === 'completed') {
    return {
      icon: <Trophy className="w-4 h-4 text-amber-600" />,
      badge: 'Missão cumprida!',
      message: `Você levou ${mascotName} até ${goalEmoji}! Que trabalho incrível!`,
      containerClass: 'bg-amber-50/90 border-amber-200/90',
      iconBgClass: 'bg-amber-100',
      badgeClass: 'text-amber-700',
      textClass: 'text-amber-950',
    };
  }

  if (phase === 'idle') {
    return {
      icon: isDrag ? (
        <Hand className="w-4 h-4 text-indigo-600" />
      ) : (
        <MousePointer2 className="w-4 h-4 text-indigo-600" />
      ),
      badge: 'Dica para ⭐⭐⭐',
      message: isDrag
        ? `Clique e segure ${mascotName} no círculo verde, depois arraste devagarinho pelo meio da trilha até ${goalEmoji}!`
        : `Encoste o mouse em ${mascotName} no círculo verde e deslize devagarinho pelo meio da trilha até ${goalEmoji}!`,
      containerClass: 'bg-indigo-50/85 border-indigo-200/80',
      iconBgClass: 'bg-indigo-100',
      badgeClass: 'text-indigo-700',
      textClass: 'text-indigo-950',
    };
  }

  // phase === 'playing'
  if (isDrag && !isDragging) {
    return {
      icon: <Hand className="w-4 h-4 text-sky-600" />,
      badge: 'Continue arrastando',
      message: `Clique e segure ${mascotName} novamente para seguir pela trilha no seu ritmo até ${goalEmoji}.`,
      containerClass: 'bg-sky-50/90 border-sky-200/80',
      iconBgClass: 'bg-sky-100',
      badgeClass: 'text-sky-700',
      textClass: 'text-sky-950',
    };
  }

  if (metrics.isOffTrack) {
    return {
      icon: <Compass className="w-4 h-4 text-amber-600" />,
      badge: 'Volte para a trilha',
      message: `Sem pressa! Traga ${mascotName} de volta para dentro da trilha e siga a linha pontilhada para garantir 3 estrelas.`,
      containerClass: 'bg-amber-50/90 border-amber-200/90',
      iconBgClass: 'bg-amber-100',
      badgeClass: 'text-amber-700',
      textClass: 'text-amber-950',
    };
  }

  if (metrics.progress >= 0.8) {
    return {
      icon: <Sparkles className="w-4 h-4 text-emerald-600" />,
      badge: 'Quase lá!',
      message: `Falta pouquinho! Continue firme com ${mascotName} até chegar em ${goalEmoji}!`,
      containerClass: 'bg-emerald-50/90 border-emerald-200/90',
      iconBgClass: 'bg-emerald-100',
      badgeClass: 'text-emerald-700',
      textClass: 'text-emerald-950',
    };
  }

  if (metrics.offTrackCount === 0 && metrics.accuracy >= 85) {
    return {
      icon: <Star className="w-4 h-4 text-emerald-600 fill-emerald-500" />,
      badge: 'Rumo às 3 estrelas!',
      message: 'Incrível! Bem no meio da trilha, caminho certo para conquistar 3 estrelas!',
      containerClass: 'bg-emerald-50/85 border-emerald-200/80',
      iconBgClass: 'bg-emerald-100',
      badgeClass: 'text-emerald-700',
      textClass: 'text-emerald-950',
    };
  }

  return {
    icon: <Star className="w-4 h-4 text-violet-600 fill-violet-400" />,
    badge: 'Dica para ⭐⭐⭐',
    message: `Vá devagar nas curvas e mantenha ${mascotName} pertinho da linha pontilhada no centro da trilha!`,
    containerClass: 'bg-violet-50/85 border-violet-200/80',
    iconBgClass: 'bg-violet-100',
    badgeClass: 'text-violet-700',
    textClass: 'text-violet-950',
  };
}

export function StarCoachTip(props: StarCoachTipProps) {
  const tip = getTipConfig(props);

  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2 transition-colors duration-200 ${tip.containerClass}`}
      role="status"
      aria-live="polite"
    >
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${tip.iconBgClass}`}
      >
        {tip.icon}
      </div>
      <div className="min-w-0 leading-snug">
        <div className={`text-[11px] font-extrabold uppercase tracking-wide ${tip.badgeClass}`}>
          {tip.badge}
        </div>
        <p className={`text-xs sm:text-sm font-bold ${tip.textClass}`}>{tip.message}</p>
      </div>
    </div>
  );
}
