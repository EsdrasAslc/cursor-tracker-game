import type { AttemptRecord } from '../../types/game';
import { STAGES } from '../../data/stages';

interface EvolutionLineChartProps {
  attempts: AttemptRecord[];
  childName: string;
}

export function EvolutionLineChart({ attempts, childName }: EvolutionLineChartProps) {
  const ordered = [...attempts].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  if (ordered.length === 0) {
    return (
      <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-6 text-center text-sm font-semibold text-slate-400">
        Nenhuma jogada registrada para este filtro ainda.
      </div>
    );
  }

  const width = 700;
  const height = 240;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx: number) =>
    ordered.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (ordered.length - 1)) * plotW;
  const getY = (val: number) => padTop + plotH - (Math.max(0, Math.min(100, val)) / 100) * plotH;

  const accPath = ordered
    .map((a, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(a.accuracy).toFixed(1)}`)
    .join(' ');

  const smoothPath = ordered
    .map((a, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(a.smoothness).toFixed(1)}`)
    .join(' ');

  const first = ordered[0];
  const last = ordered[ordered.length - 1];
  const accEvolution = last.accuracy - first.accuracy;
  const smoothEvolution = last.smoothness - first.smoothness;

  const stageTitleById = new Map(STAGES.map((s) => [s.id, s.title]));

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-800">
            Curva de Evolução — {childName}
          </h3>
          <p className="text-xs font-semibold text-slate-500">
            Acompanhe como a precisão e a estabilidade do traçado evoluem a cada nova jogada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold">
          <span className="inline-flex items-center gap-1.5 text-emerald-700">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            Precisão
          </span>
          <span className="inline-flex items-center gap-1.5 text-indigo-700">
            <span className="w-3 h-3 rounded-full bg-indigo-500" />
            Estabilidade
          </span>
        </div>
      </div>

      {ordered.length >= 2 && (
        <div className="flex flex-wrap gap-2 mb-4 text-xs font-bold">
          <span
            className={`px-3 py-1 rounded-full ${
              accEvolution >= 0
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            Evolução em Precisão (1ª → última):{' '}
            {accEvolution >= 0 ? `+${accEvolution}%` : `${accEvolution}%`}
          </span>
          <span
            className={`px-3 py-1 rounded-full ${
              smoothEvolution >= 0
                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            Evolução em Estabilidade:{' '}
            {smoothEvolution >= 0 ? `+${smoothEvolution}%` : `${smoothEvolution}%`}
          </span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[460px]">
          {/* Horizontal grid lines */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray={tick === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={11}
                  fontWeight={700}
                  fill="#94a3b8"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Lines */}
          {ordered.length > 1 && (
            <>
              <path
                d={smoothPath}
                fill="none"
                stroke="#6366f1"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 4"
              />
              <path
                d={accPath}
                fill="none"
                stroke="#10b981"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Data Points */}
          {ordered.map((a, idx) => {
            const x = getX(idx);
            const yAcc = getY(a.accuracy);
            const ySmooth = getY(a.smoothness);
            const stageName = stageTitleById.get(a.stageId) ?? `Fase ${a.stageId}`;
            return (
              <g key={a.id}>
                <circle cx={x} cy={ySmooth} r={5} fill="#6366f1" stroke="#ffffff" strokeWidth={2}>
                  <title>{`#${idx + 1} · Fase ${a.stageId} (${stageName}) — Estabilidade: ${a.smoothness}%`}</title>
                </circle>
                <circle cx={x} cy={yAcc} r={6} fill="#10b981" stroke="#ffffff" strokeWidth={2.5}>
                  <title>{`#${idx + 1} · Fase ${a.stageId} (${stageName}) — Precisão: ${a.accuracy}%`}</title>
                </circle>
                {/* X-axis label */}
                <text
                  x={x}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  fill="#64748b"
                >
                  #{idx + 1} (F{a.stageId})
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
