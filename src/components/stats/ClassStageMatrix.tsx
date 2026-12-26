import type { AttemptRecord, ChildProfile } from '../../types/game';
import { STAGES } from '../../data/stages';

interface ClassStageMatrixProps {
  childrenList: ChildProfile[];
  attempts: AttemptRecord[];
  activeChildId: string | null;
  onSelectChildForEvolution: (childId: string) => void;
}

export function ClassStageMatrix({
  childrenList,
  attempts,
  activeChildId,
  onSelectChildForEvolution,
}: ClassStageMatrixProps) {
  if (childrenList.length === 0) return null;

  const getBest = (childId: string, stageId: number): AttemptRecord | null => {
    const list = attempts.filter((a) => a.childId === childId && a.stageId === stageId);
    if (list.length === 0) return null;
    return list.reduce((best, curr) =>
      curr.stars > best.stars || (curr.stars === best.stars && curr.accuracy > best.accuracy)
        ? curr
        : best
    );
  };

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm overflow-hidden">
      <div className="mb-4">
        <h3 className="font-display font-bold text-lg text-slate-800">
          Mapa de Desempenho da Turma por Fase
        </h3>
        <p className="text-xs font-semibold text-slate-500">
          Melhor precisão (%) e estrelas conquistadas por cada criança em cada uma das 10 fases. Clique em uma criança para ver sua evolução individual.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b-2 border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase">
              <th className="py-2.5 pr-3 sticky left-0 bg-white">Criança</th>
              {STAGES.map((stage) => (
                <th key={stage.id} className="py-2.5 px-1.5 text-center" title={stage.title}>
                  <div className="text-base leading-none mb-0.5">{stage.mascotEmoji}</div>
                  <div>F{stage.id}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {childrenList.map((child) => (
              <tr
                key={child.id}
                onClick={() => onSelectChildForEvolution(child.id)}
                className={`cursor-pointer transition-colors ${
                  child.id === activeChildId ? 'bg-indigo-50/50 hover:bg-indigo-50' : 'hover:bg-slate-50'
                }`}
              >
                <td className="py-2.5 pr-3 sticky left-0 bg-inherit">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{child.avatarEmoji}</span>
                    <div className="leading-tight">
                      <div className="font-extrabold text-slate-800 max-w-[130px] truncate">
                        {child.name}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400">
                        {child.classroom}
                      </div>
                    </div>
                  </div>
                </td>
                {STAGES.map((stage) => {
                  const best = getBest(child.id, stage.id);
                  if (!best) {
                    return (
                      <td key={stage.id} className="py-2 px-1 text-center">
                        <span className="inline-block w-11 py-1.5 rounded-xl bg-slate-100 text-slate-300 font-bold">
                          —
                        </span>
                      </td>
                    );
                  }
                  const tone =
                    best.accuracy >= 85
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : best.accuracy >= 65
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : 'bg-rose-100 text-rose-800 border-rose-200';
                  return (
                    <td key={stage.id} className="py-2 px-1 text-center">
                      <div
                        className={`inline-flex flex-col items-center justify-center w-12 py-1 rounded-xl border ${tone}`}
                      >
                        <span className="font-extrabold leading-tight">{best.accuracy}%</span>
                        <span className="text-[9px] leading-none mt-0.5">
                          {'⭐'.repeat(best.stars)}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
