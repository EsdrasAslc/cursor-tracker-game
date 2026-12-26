import { Hand, MousePointer2 } from 'lucide-react';
import type { GameMode } from '../../types/game';

interface ModeSwitcherProps {
  mode: GameMode;
  onChange: (mode: GameMode) => void;
  variant?: 'cards' | 'compact';
}

const MODES: {
  id: GameMode;
  title: string;
  shortTitle: string;
  description: string;
  emoji: string;
}[] = [
  {
    id: 'trace',
    title: 'Apenas Traçado',
    shortTitle: 'Traçado',
    description: 'Mova o mouse pela trilha sem precisar clicar',
    emoji: '🖱️',
  },
  {
    id: 'drag',
    title: 'Pegar e Arrastar',
    shortTitle: 'Arrastar',
    description: 'Clique, segure o mascote e arraste até o fim',
    emoji: '✊',
  },
];

export function ModeSwitcher({
  mode,
  onChange,
  variant = 'cards',
}: ModeSwitcherProps) {
  if (variant === 'compact') {
    return (
      <div
        className="inline-flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200/80"
        role="group"
        aria-label="Modo de jogo"
      >
        {MODES.map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              title={item.description}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                active
                  ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-indigo-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {item.id === 'trace' ? (
                <MousePointer2 className="w-3.5 h-3.5" />
              ) : (
                <Hand className="w-3.5 h-3.5" />
              )}
              <span>{item.shortTitle}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Escolha o tipo de minigame">
      {MODES.map((item) => {
        const active = mode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`flex items-center gap-3.5 p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
              active
                ? 'bg-white border-indigo-500 shadow-md shadow-indigo-100 ring-2 ring-indigo-200'
                : 'bg-white/80 hover:bg-white border-slate-200 hover:border-indigo-300'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 transition-colors ${
                active ? 'bg-indigo-100' : 'bg-slate-100'
              }`}
            >
              {item.emoji}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base text-slate-800">
                  {item.title}
                </span>
                {active && (
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                    Ativo
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                {item.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
