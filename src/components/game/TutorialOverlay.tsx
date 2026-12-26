import { CheckCircle2, HelpCircle } from 'lucide-react';
import type { GameMode, GamePhase, StageDefinition, TutorialStep } from '../../types/game';

interface TutorialOverlayProps {
  stage: StageDefinition;
  mode: GameMode;
  phase: GamePhase;
  progress: number;
}

const TRACE_TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Encoste na Formiguinha',
    description:
      'Mova o mouse até o círculo verde onde está a formiguinha. Não precisa clicar, é só encostar!',
    targetProgress: 0,
  },
  {
    title: '2. Siga pela Ponte',
    description:
      'Deslize o mouse bem devagarinho seguindo a linha pontilhada no centro, sem sair da ponte.',
    targetProgress: 0.5,
  },
  {
    title: '3. Chegue até a Maçã!',
    description:
      'Quando a formiguinha alcançar a maçã no final da ponte, você completa a fase e ganha estrelas!',
    targetProgress: 1,
  },
];

const DRAG_TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Pegue a Formiguinha',
    description:
      'Leve o mouse até o círculo verde, clique e SEGURE o botão do mouse para pegar a formiguinha!',
    targetProgress: 0,
  },
  {
    title: '2. Arraste pela Ponte',
    description:
      'Sem soltar o botão, arraste a formiguinha devagarinho seguindo a linha pontilhada no meio da ponte.',
    targetProgress: 0.5,
  },
  {
    title: '3. Chegue até a Maçã!',
    description:
      'Leve a formiguinha até a maçã no final da ponte para completar a fase e conquistar 3 estrelas!',
    targetProgress: 1,
  },
];

export function TutorialOverlay({ stage, mode, phase, progress }: TutorialOverlayProps) {
  if (!stage.isTutorial) return null;

  const steps = mode === 'drag' ? DRAG_TUTORIAL_STEPS : TRACE_TUTORIAL_STEPS;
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
            Tutorial Interativo — {mode === 'drag' ? 'Modo Pegar e Arrastar' : 'Modo Apenas Traçado'}
          </h3>
          <p className="text-xs font-semibold text-emerald-700">
            {mode === 'drag'
              ? 'Acompanhe os 3 passinhos abaixo enquanto segura e arrasta na tela!'
              : 'Acompanhe os 3 passinhos abaixo enquanto desliza o mouse na tela!'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {steps.map((step, idx) => {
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
