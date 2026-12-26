import { CheckCircle2, HelpCircle } from 'lucide-react';
import type { GamePhase, StageDefinition } from '../../types/game';

interface TutorialOverlayProps {
  stage: StageDefinition;
  phase: GamePhase;
  progress: number;
}

export function TutorialOverlay({ stage, phase, progress }: TutorialOverlayProps) {
  if (!stage.isTutorial || !stage.tutorialSteps) return null;

  const activeStepIndex =
    phase === 'idle' ? 0 : phase === 'completed' ? 3 : progress >= 0.85 ? 2 : 1;

  return (
    <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border-2 border-emerald-200 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-emerald-500 text-white shadow-sm">
          <HelpCircle className="w-4 h-4" />
        </span>
        <div>
          <h3 className="font-display font-bold text-sm sm:text-base text-emerald-900">
            Tutorial Interativo — Como Jogar
          </h3>
          <p className="text-xs font-semibold text-emerald-700">
            Acompanhe os 3 passinhos abaixo enquanto mexe o mouse na tela!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {stage.tutorialSteps.map((step, idx) => {
          const isDone = activeStepIndex > idx;
          const isActive = activeStepIndex === idx;
          return (
            <div
              key={step.title}
              className={`rounded-xl p-3 border-2 transition-all ${
                isDone
                  ? 'bg-emerald-100/70 border-emerald-300 text-emerald-900'
                  : isActive
                    ? 'bg-white border-emerald-500 shadow-md ring-2 ring-emerald-200'
                    : 'bg-white/60 border-slate-200 text-slate-500'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-extrabold">{step.title}</span>
                {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                {isActive && (
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                    Agora
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed font-semibold opacity-90">
                {step.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
