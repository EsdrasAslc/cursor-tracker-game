import { Laptop, Mouse } from 'lucide-react';
import type { AttemptRecord, GameMode } from '../../types/game';
import { formatDuration } from '../../engine/metricsCalculator';

interface InputDeviceComparisonCardProps {
  attempts: AttemptRecord[];
  mode: GameMode;
  scopeLabel: string;
}

interface DeviceBucket {
  count: number;
  avgAccuracy: number;
  avgSmoothness: number;
  avgDurationMs: number;
}

function summarize(list: AttemptRecord[]): DeviceBucket {
  const count = list.length;
  if (count === 0) {
    return { count: 0, avgAccuracy: 0, avgSmoothness: 0, avgDurationMs: 0 };
  }
  return {
    count,
    avgAccuracy: Math.round(list.reduce((s, a) => s + a.accuracy, 0) / count),
    avgSmoothness: Math.round(list.reduce((s, a) => s + a.smoothness, 0) / count),
    avgDurationMs: Math.round(list.reduce((s, a) => s + a.durationMs, 0) / count),
  };
}

export function InputDeviceComparisonCard({
  attempts,
  mode,
  scopeLabel,
}: InputDeviceComparisonCardProps) {
  const mouseStats = summarize(attempts.filter((a) => a.inputDevice === 'mouse'));
  const touchpadStats = summarize(attempts.filter((a) => a.inputDevice === 'touchpad'));

  if (mouseStats.count === 0 && touchpadStats.count === 0) return null;

  const modeLabel = mode === 'drag' ? 'Pegar e Arrastar' : 'Apenas Traçado';

  let insightText: string | null = null;
  if (mouseStats.count > 0 && touchpadStats.count > 0) {
    const diff = mouseStats.avgAccuracy - touchpadStats.avgAccuracy;
    if (Math.abs(diff) <= 3) {
      insightText = 'Desempenho bem equilibrado entre Mouse e Touchpad neste modo.';
    } else if (diff > 0) {
      insightText = `Precisão ${diff}% maior usando Mouse em comparação ao Touchpad.`;
    } else {
      insightText = `Precisão ${Math.abs(diff)}% maior usando Touchpad em comparação ao Mouse.`;
    }
  }

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-800">
            Análise por Dispositivo: Mouse vs Touchpad
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            {scopeLabel} · Modo {modeLabel}
          </p>
        </div>
        {insightText && (
          <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
            💡 {insightText}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Mouse */}
        <div className="rounded-2xl border-2 border-sky-100 bg-sky-50/40 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                <Mouse className="w-5 h-5" />
              </span>
              <div>
                <div className="font-display font-bold text-slate-800">Mouse</div>
                <div className="text-[11px] font-bold text-slate-500">
                  {mouseStats.count} {mouseStats.count === 1 ? 'jogada' : 'jogadas'}
                </div>
              </div>
            </div>
          </div>

          {mouseStats.count === 0 ? (
            <p className="text-xs font-semibold text-slate-400">
              Sem jogadas registradas com Mouse neste modo.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white rounded-xl p-2 border border-sky-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Precisão</div>
                <div className="text-base font-extrabold text-emerald-700 tabular-nums">
                  {mouseStats.avgAccuracy}%
                </div>
              </div>
              <div className="bg-white rounded-xl p-2 border border-sky-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Estabil.</div>
                <div className="text-base font-extrabold text-indigo-700 tabular-nums">
                  {mouseStats.avgSmoothness}%
                </div>
              </div>
              <div className="bg-white rounded-xl p-2 border border-sky-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Tempo</div>
                <div className="text-base font-extrabold text-sky-700 tabular-nums">
                  {formatDuration(mouseStats.avgDurationMs)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Touchpad */}
        <div className="rounded-2xl border-2 border-violet-100 bg-violet-50/40 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
                <Laptop className="w-5 h-5" />
              </span>
              <div>
                <div className="font-display font-bold text-slate-800">Touchpad</div>
                <div className="text-[11px] font-bold text-slate-500">
                  {touchpadStats.count} {touchpadStats.count === 1 ? 'jogada' : 'jogadas'}
                </div>
              </div>
            </div>
          </div>

          {touchpadStats.count === 0 ? (
            <p className="text-xs font-semibold text-slate-400">
              Sem jogadas registradas com Touchpad neste modo.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white rounded-xl p-2 border border-violet-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Precisão</div>
                <div className="text-base font-extrabold text-emerald-700 tabular-nums">
                  {touchpadStats.avgAccuracy}%
                </div>
              </div>
              <div className="bg-white rounded-xl p-2 border border-violet-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Estabil.</div>
                <div className="text-base font-extrabold text-indigo-700 tabular-nums">
                  {touchpadStats.avgSmoothness}%
                </div>
              </div>
              <div className="bg-white rounded-xl p-2 border border-violet-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Tempo</div>
                <div className="text-base font-extrabold text-violet-700 tabular-nums">
                  {formatDuration(touchpadStats.avgDurationMs)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
