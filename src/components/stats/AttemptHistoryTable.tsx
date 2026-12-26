import { TrendingDown, TrendingUp } from 'lucide-react';
import type { AttemptRecord } from '../../types/game';
import { STAGES } from '../../data/stages';
import { computeAttemptDelta, formatDuration } from '../../engine/metricsCalculator';
import { StarRating } from '../ui/StarRating';

interface AttemptHistoryTableProps {
  attempts: AttemptRecord[];
  allChildAttempts: AttemptRecord[];
}

export function AttemptHistoryTable({
  attempts,
  allChildAttempts,
}: AttemptHistoryTableProps) {
  const stageMap = new Map(STAGES.map((s) => [s.id, s]));
  const newestFirst = [...attempts].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  if (newestFirst.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm overflow-hidden">
      <div className="mb-3">
        <h3 className="font-display font-bold text-lg text-slate-800">
          Histórico de Jogadas
        </h3>
        <p className="text-xs font-semibold text-slate-500">
          Cada tentativa mostra o comparativo direto com a jogada anterior na mesma fase.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b-2 border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase">
              <th className="py-2.5 pr-3">Quando</th>
              <th className="py-2.5 px-2">Dispositivo</th>
              <th className="py-2.5 px-2">Fase</th>
              <th className="py-2.5 px-2">Estrelas</th>
              <th className="py-2.5 px-2">Precisão</th>
              <th className="py-2.5 px-2">Estabilidade</th>
              <th className="py-2.5 px-2">Tempo</th>
              <th className="py-2.5 px-2">Saídas</th>
              <th className="py-2.5 pl-2">Evolução</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
            {newestFirst.map((att) => {
              const stage = stageMap.get(att.stageId);
              const delta = computeAttemptDelta(att, allChildAttempts);
              const date = new Date(att.timestamp);

              return (
                <tr key={att.id} className="hover:bg-slate-50/80">
                  <td className="py-2.5 pr-3 text-slate-500 whitespace-nowrap">
                    {date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}{' '}
                    {date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                        att.inputDevice === 'touchpad'
                          ? 'bg-violet-100 text-violet-700'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {att.inputDevice === 'touchpad' ? '💻 Touchpad' : '🖱️ Mouse'}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 font-extrabold text-slate-800 whitespace-nowrap">
                    {stage?.mascotEmoji} F{att.stageId} · {stage?.title}
                  </td>
                  <td className="py-2.5 px-2">
                    <StarRating stars={att.stars} size="sm" />
                  </td>
                  <td className="py-2.5 px-2 font-extrabold text-emerald-700 tabular-nums">
                    {att.accuracy}%
                  </td>
                  <td className="py-2.5 px-2 font-extrabold text-indigo-700 tabular-nums">
                    {att.smoothness}%
                  </td>
                  <td className="py-2.5 px-2 tabular-nums">{formatDuration(att.durationMs)}</td>
                  <td className="py-2.5 px-2 tabular-nums">{att.offTrackCount}</td>
                  <td className="py-2.5 pl-2 whitespace-nowrap">
                    {delta.hasPrevious ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                          delta.accuracyDelta >= 0
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {delta.accuracyDelta >= 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        {delta.accuracyDelta >= 0
                          ? `+${delta.accuracyDelta}%`
                          : `${delta.accuracyDelta}%`}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">1ª tentativa</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
