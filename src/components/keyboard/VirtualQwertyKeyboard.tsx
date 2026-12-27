import { FINGER_ZONE_META, QWERTY_ROWS } from '../../data/keyboardLessons';
import type { QwertyKeyDef } from '../../types/keyboard';

interface VirtualQwertyKeyboardProps {
  targetKey: string | null;
  focusKeys?: string[];
  showTargetGuide: boolean;
  showFingerColors: boolean;
  feedbackKey: { key: string; status: 'hit' | 'miss' } | null;
  onVirtualKeyPress?: (key: string) => void;
}

const ROW_OFFSETS: Record<0 | 1 | 2 | 3, string> = {
  0: 'pl-0',
  1: 'pl-2 sm:pl-4',
  2: 'pl-5 sm:pl-10',
  3: 'pl-0',
};

export function VirtualQwertyKeyboard({
  targetKey,
  focusKeys = [],
  showTargetGuide,
  showFingerColors,
  feedbackKey,
  onVirtualKeyPress,
}: VirtualQwertyKeyboardProps) {
  const focusSet = new Set(focusKeys);

  const getKeyClasses = (def: QwertyKeyDef) => {
    const isTarget = showTargetGuide && targetKey === def.key;
    const isHit = feedbackKey?.key === def.key && feedbackKey.status === 'hit';
    const isMiss = feedbackKey?.key === def.key && feedbackKey.status === 'miss';
    const isFocus = focusSet.size > 0 && focusSet.has(def.key);
    const isDimmed = focusSet.size > 0 && !isFocus && !isTarget;
    const fingerMeta = FINGER_ZONE_META[def.finger];

    if (isHit) {
      return 'bg-emerald-500 text-white border-emerald-700 scale-95 shadow-inner ring-4 ring-emerald-200';
    }
    if (isMiss) {
      return 'bg-rose-500 text-white border-rose-700 scale-95 ring-4 ring-rose-200';
    }
    if (isTarget) {
      return 'bg-indigo-600 text-white border-indigo-800 -translate-y-0.5 shadow-lg shadow-indigo-200 ring-4 ring-indigo-300/80';
    }
    if (showFingerColors) {
      return `${fingerMeta.bgClass} ${fingerMeta.borderClass} ${fingerMeta.textClass} hover:brightness-95 ${
        isDimmed ? 'opacity-45' : ''
      }`;
    }
    return `bg-white border-slate-300 text-slate-700 hover:bg-slate-50 ${
      isDimmed ? 'opacity-45' : ''
    }`;
  };

  return (
    <div className="bg-slate-100/90 border-2 border-slate-200/90 rounded-3xl p-3 sm:p-5 shadow-inner select-none">
      <div className="flex flex-col gap-2 sm:gap-2.5 max-w-3xl mx-auto">
        {QWERTY_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 ${
              ROW_OFFSETS[rowIdx as 0 | 1 | 2 | 3]
            }`}
          >
            {row.map((def) => {
              const isSpace = def.width === 'space';
              const isTarget = showTargetGuide && targetKey === def.key;
              return (
                <button
                  key={def.key}
                  type="button"
                  onClick={() => onVirtualKeyPress?.(def.key)}
                  aria-label={isSpace ? 'Barra de espaço' : `Tecla ${def.label}`}
                  className={`relative flex flex-col items-center justify-center font-display font-bold border-2 border-b-4 rounded-xl sm:rounded-2xl transition-all duration-100 cursor-pointer active:translate-y-0.5 ${
                    isSpace
                      ? 'w-56 sm:w-80 h-11 sm:h-13 text-xs sm:text-sm tracking-widest'
                      : 'w-8 sm:w-13 md:w-14 h-11 sm:h-14 text-sm sm:text-lg'
                  } ${getKeyClasses(def)}`}
                >
                  <span>{def.label}</span>

                  {/* Tactile homing bar for F and J */}
                  {def.isHomeBump && (
                    <span
                      className={`absolute bottom-1.5 w-3.5 h-1 rounded-full ${
                        isTarget ? 'bg-white/90' : 'bg-current opacity-55'
                      }`}
                      title="Tecla guia com relevo"
                    />
                  )}

                  {/* Pulsing dot on target key */}
                  {isTarget && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-white shadow-sm animate-bounce"
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Compact legend */}
      <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-bold text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-1 rounded-full bg-slate-500 inline-block" />
          Relevo guia nas teclas <strong className="text-slate-700">F</strong> e{' '}
          <strong className="text-slate-700">J</strong>
        </span>
        {showFingerColors && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              Mão Esquerda (Indicador: F/G/R/T/V/B)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
              Mão Direita (Indicador: J/H/Y/U/N/M)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
              Polegares (Espaço)
            </span>
          </>
        )}
      </div>
    </div>
  );
}
