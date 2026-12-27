import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { KeyboardAttemptRecord } from '../../types/keyboard';
import { QWERTY_ROWS } from '../../data/keyboardLessons';

interface KeyboardMissedKeysCardProps {
  attempts: KeyboardAttemptRecord[];
  scopeLabel: string;
}

const ROW_OFFSETS: Record<0 | 1 | 2 | 3, string> = {
  0: 'pl-0',
  1: 'pl-1.5 sm:pl-3',
  2: 'pl-3 sm:pl-6',
  3: 'pl-0',
};

export function KeyboardMissedKeysCard({
  attempts,
  scopeLabel,
}: KeyboardMissedKeysCardProps) {
  const { missedMap, sortedEntries, maxCount, totalMistakes } = useMemo(() => {
    const counts: Record<string, number> = {};
    let total = 0;

    for (const attempt of attempts) {
      if (!attempt.missedKeys) continue;
      for (const [key, count] of Object.entries(attempt.missedKeys)) {
        if (count > 0) {
          counts[key] = (counts[key] ?? 0) + count;
          total += count;
        }
      }
    }

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const max = entries[0]?.[1] ?? 0;
    return {
      missedMap: counts,
      sortedEntries: entries,
      maxCount: max,
      totalMistakes: total,
    };
  }, [attempts]);

  const getHeatClasses = (key: string) => {
    const count = missedMap[key] ?? 0;
    if (count === 0 || maxCount === 0) {
      return 'bg-slate-50 border-slate-200 text-slate-400';
    }
    const ratio = count / maxCount;
    if (ratio >= 0.7) {
      return 'bg-rose-500 border-rose-700 text-white shadow-sm';
    }
    if (ratio >= 0.35) {
      return 'bg-amber-400 border-amber-600 text-amber-950';
    }
    return 'bg-amber-100 border-amber-300 text-amber-800';
  };

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
            {totalMistakes > 0 ? (
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            )}
            <span>Mapa de Calor — Teclas com Mais Erros</span>
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            {scopeLabel} • {totalMistakes}{' '}
            {totalMistakes === 1 ? 'erro registrado' : 'erros registrados'} no total
          </p>
        </div>

        {totalMistakes > 0 && (
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-amber-100 border border-amber-300" />
              Poucos
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-amber-400 border border-amber-600" />
              Moderado
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-rose-500 border border-rose-700" />
              Reforçar
            </span>
          </div>
        )}
      </div>

      {totalMistakes === 0 ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm font-bold text-emerald-700">
          Excelente! Nenhum erro de tecla registrado para este filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
          {/* Mini QWERTY Heatmap */}
          <div className="lg:col-span-2 bg-slate-100/80 border border-slate-200 rounded-2xl p-3 space-y-1.5">
            {QWERTY_ROWS.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className={`flex items-center justify-center gap-1 ${
                  ROW_OFFSETS[rowIdx as 0 | 1 | 2 | 3]
                }`}
              >
                {row.map((def) => {
                  const count = missedMap[def.key] ?? 0;
                  const isSpace = def.width === 'space';
                  return (
                    <div
                      key={def.key}
                      title={
                        count > 0
                          ? `${isSpace ? 'ESPAÇO' : def.label}: ${count} ${count === 1 ? 'erro' : 'erros'}`
                          : `${isSpace ? 'ESPAÇO' : def.label}: sem erros`
                      }
                      className={`relative flex flex-col items-center justify-center rounded-lg border font-display font-bold transition-colors ${
                        isSpace
                          ? 'w-36 sm:w-48 h-8 text-[10px]'
                          : 'w-7 sm:w-9 h-8 sm:h-9 text-xs'
                      } ${getHeatClasses(def.key)}`}
                    >
                      <span>{def.label}</span>
                      {count > 0 && (
                        <span className="text-[9px] leading-none font-extrabold opacity-90">
                          {count}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Ranked Top Missed Keys */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Prioridade de Reforço
            </p>
            <div className="flex flex-wrap gap-2">
              {sortedEntries.slice(0, 8).map(([key, count]) => (
                <div
                  key={key}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-extrabold"
                >
                  <span className="font-display text-sm">
                    {key === ' ' ? 'ESPAÇO' : key}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-white text-rose-600 text-[11px]">
                    {count}x
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] font-semibold text-slate-400 pt-1">
              Sugestão: repita a lição correspondente às teclas em destaque usando o guia visual.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
