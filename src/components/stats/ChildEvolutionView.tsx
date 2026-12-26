import { useMemo, useState } from 'react';
import { Award, Clock, Crosshair, Activity } from 'lucide-react';
import type { AttemptRecord, ChildProfile, GameMode, InputDevice } from '../../types/game';
import { STAGES } from '../../data/stages';
import { formatDuration } from '../../engine/metricsCalculator';
import { KpiCard } from './KpiCard';
import { EvolutionLineChart } from './EvolutionLineChart';
import { AttemptHistoryTable } from './AttemptHistoryTable';
import { InputDeviceComparisonCard } from './InputDeviceComparisonCard';

interface ChildEvolutionViewProps {
  mode: GameMode;
  childrenList: ChildProfile[];
  attempts: AttemptRecord[];
  selectedChildId: string | null;
  onSelectChildId: (childId: string) => void;
}

export function ChildEvolutionView({
  mode,
  childrenList,
  attempts,
  selectedChildId,
  onSelectChildId,
}: ChildEvolutionViewProps) {
  const [stageFilter, setStageFilter] = useState<number | 'all'>('all');
  const [deviceFilter, setDeviceFilter] = useState<InputDevice | 'all'>('all');

  const currentChild = useMemo(() => {
    return (
      childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0] ?? null
    );
  }, [childrenList, selectedChildId]);

  const allChildAttempts = useMemo(() => {
    if (!currentChild) return [];
    return attempts.filter((a) => a.childId === currentChild.id);
  }, [attempts, currentChild]);

  const filteredAttempts = useMemo(() => {
    return allChildAttempts.filter(
      (a) =>
        (stageFilter === 'all' || a.stageId === stageFilter) &&
        (deviceFilter === 'all' || a.inputDevice === deviceFilter)
    );
  }, [allChildAttempts, stageFilter, deviceFilter]);

  if (!currentChild) return null;

  const avgAccuracy =
    filteredAttempts.length > 0
      ? Math.round(
          filteredAttempts.reduce((s, a) => s + a.accuracy, 0) / filteredAttempts.length
        )
      : 0;
  const avgSmoothness =
    filteredAttempts.length > 0
      ? Math.round(
          filteredAttempts.reduce((s, a) => s + a.smoothness, 0) / filteredAttempts.length
        )
      : 0;
  const avgDuration =
    filteredAttempts.length > 0
      ? Math.round(
          filteredAttempts.reduce((s, a) => s + a.durationMs, 0) / filteredAttempts.length
        )
      : 0;

  return (
    <div className="space-y-5">
      {/* Selector Bar */}
      <div className="bg-white rounded-2xl border-2 border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="select-child-stats" className="text-xs font-extrabold text-slate-500 uppercase">
              Criança:
            </label>
            <select
              id="select-child-stats"
              value={currentChild.id}
              onChange={(e) => onSelectChildId(e.target.value)}
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 focus:border-indigo-400 focus:outline-none"
            >
              {childrenList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.avatarEmoji} {c.name} ({c.classroom})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="select-device-child" className="text-xs font-extrabold text-slate-500 uppercase">
              Dispositivo:
            </label>
            <select
              id="select-device-child"
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value as InputDevice | 'all')}
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 focus:border-indigo-400 focus:outline-none"
            >
              <option value="all">Mouse + Touchpad</option>
              <option value="mouse">🖱️ Apenas Mouse</option>
              <option value="touchpad">💻 Apenas Touchpad</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="select-stage-child" className="text-xs font-extrabold text-slate-500 uppercase">
              Filtrar Fase:
            </label>
            <select
              id="select-stage-child"
              value={stageFilter}
              onChange={(e) =>
                setStageFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 focus:border-indigo-400 focus:outline-none"
            >
              <option value="all">Todas as Fases ({allChildAttempts.length} jogadas)</option>
              {STAGES.map((s) => {
                const count = allChildAttempts.filter((a) => a.stageId === s.id).length;
                return (
                  <option key={s.id} value={s.id}>
                    Fase {s.id}: {s.title} ({count})
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Individual KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Jogadas no Filtro"
          value={filteredAttempts.length}
          sublabel={stageFilter === 'all' ? 'Todas as fases' : `Fase ${stageFilter}`}
          icon={<Award className="w-6 h-6" />}
          accentClasses="bg-amber-50 text-amber-600"
        />
        <KpiCard
          label="Precisão Média"
          value={`${avgAccuracy}%`}
          sublabel="Proximidade da trilha"
          icon={<Crosshair className="w-6 h-6" />}
          accentClasses="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Estabilidade Média"
          value={`${avgSmoothness}%`}
          sublabel="Suavidade do movimento"
          icon={<Activity className="w-6 h-6" />}
          accentClasses="bg-indigo-50 text-indigo-600"
        />
        <KpiCard
          label="Tempo Médio"
          value={formatDuration(avgDuration)}
          sublabel="Por fase completada"
          icon={<Clock className="w-6 h-6" />}
          accentClasses="bg-sky-50 text-sky-600"
        />
      </div>

      {/* Mouse vs Touchpad comparison for this child */}
      <InputDeviceComparisonCard
        attempts={allChildAttempts}
        mode={mode}
        scopeLabel={currentChild.name}
      />

      {/* Line Chart */}
      <EvolutionLineChart attempts={filteredAttempts} childName={currentChild.name} />

      {/* History Table */}
      <AttemptHistoryTable
        attempts={filteredAttempts}
        allChildAttempts={allChildAttempts}
      />
    </div>
  );
}
