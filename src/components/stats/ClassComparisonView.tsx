import { useMemo, useState } from 'react';
import type { AttemptRecord, ChildProfile, GameMode, InputDevice } from '../../types/game';
import { STAGES } from '../../data/stages';
import { formatDuration } from '../../engine/metricsCalculator';
import { BarComparisonChart, type BarComparisonItem } from './BarComparisonChart';
import { ClassStageMatrix } from './ClassStageMatrix';
import { InputDeviceComparisonCard } from './InputDeviceComparisonCard';

type ComparisonMetric = 'accuracy' | 'smoothness' | 'score' | 'duration';

interface ClassComparisonViewProps {
  mode: GameMode;
  childrenList: ChildProfile[];
  attempts: AttemptRecord[];
  classrooms: string[];
  activeChildId: string | null;
  onInspectChild: (childId: string) => void;
}

export function ClassComparisonView({
  mode,
  childrenList,
  attempts,
  classrooms,
  activeChildId,
  onInspectChild,
}: ClassComparisonViewProps) {
  const [selectedClassroom, setSelectedClassroom] = useState<string>('all');
  const [selectedStageId, setSelectedStageId] = useState<number | 'all'>('all');
  const [selectedDevice, setSelectedDevice] = useState<InputDevice | 'all'>('all');
  const [metric, setMetric] = useState<ComparisonMetric>('accuracy');

  const filteredChildren = useMemo(() => {
    if (selectedClassroom === 'all') return childrenList;
    return childrenList.filter((c) => c.classroom === selectedClassroom);
  }, [childrenList, selectedClassroom]);

  const classScopedAttempts = useMemo(() => {
    const childIds = new Set(filteredChildren.map((c) => c.id));
    return attempts.filter((a) => childIds.has(a.childId));
  }, [attempts, filteredChildren]);

  const deviceFilteredAttempts = useMemo(() => {
    if (selectedDevice === 'all') return classScopedAttempts;
    return classScopedAttempts.filter((a) => a.inputDevice === selectedDevice);
  }, [classScopedAttempts, selectedDevice]);

  const filteredAttempts = useMemo(() => {
    return deviceFilteredAttempts.filter(
      (a) => selectedStageId === 'all' || a.stageId === selectedStageId
    );
  }, [deviceFilteredAttempts, selectedStageId]);

  const chartItems: BarComparisonItem[] = useMemo(() => {
    const rows: BarComparisonItem[] = [];
    for (const child of filteredChildren) {
      const cAttempts = filteredAttempts.filter((a) => a.childId === child.id);
      if (cAttempts.length === 0) continue;

      const avgAcc = Math.round(
        cAttempts.reduce((s, a) => s + a.accuracy, 0) / cAttempts.length
      );
      const avgSmooth = Math.round(
        cAttempts.reduce((s, a) => s + a.smoothness, 0) / cAttempts.length
      );
      const avgScore = Math.round(
        cAttempts.reduce((s, a) => s + a.score, 0) / cAttempts.length
      );
      const avgDur = Math.round(
        cAttempts.reduce((s, a) => s + a.durationMs, 0) / cAttempts.length
      );

      let value = avgAcc;
      let displayValue = `${avgAcc}%`;
      if (metric === 'smoothness') {
        value = avgSmooth;
        displayValue = `${avgSmooth}%`;
      } else if (metric === 'score') {
        value = avgScore;
        displayValue = `${avgScore} pts`;
      } else if (metric === 'duration') {
        value = Math.round(avgDur / 100) / 10;
        displayValue = formatDuration(avgDur);
      }

      rows.push({
        id: child.id,
        label: child.name,
        sublabel: `${child.classroom} · ${cAttempts.length} ${cAttempts.length === 1 ? 'jogada' : 'jogadas'}`,
        avatarEmoji: child.avatarEmoji,
        avatarColor: child.avatarColor,
        value,
        displayValue,
        isHighlighted: child.id === activeChildId,
      });
    }

    // For duration, lower is faster; for percentages/score, higher is better
    return rows.sort((a, b) => (metric === 'duration' ? a.value - b.value : b.value - a.value));
  }, [filteredChildren, filteredAttempts, metric, activeChildId]);

  const maxBarValue = useMemo(() => {
    if (metric === 'duration') {
      return Math.max(5, ...chartItems.map((i) => i.value));
    }
    return 100;
  }, [metric, chartItems]);

  const metricMeta: Record<ComparisonMetric, { title: string; color: string }> = {
    accuracy: {
      title: 'Comparativo de Precisão Média (%)',
      color: 'from-emerald-400 to-teal-500',
    },
    smoothness: {
      title: 'Comparativo de Estabilidade do Traçado (%)',
      color: 'from-indigo-500 to-violet-500',
    },
    score: {
      title: 'Comparativo de Pontuação Geral (0–100)',
      color: 'from-amber-400 to-orange-500',
    },
    duration: {
      title: 'Comparativo de Tempo Médio (menor é mais rápido)',
      color: 'from-sky-400 to-blue-500',
    },
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border-2 border-slate-200/80 p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="filter-class" className="text-xs font-extrabold text-slate-500 uppercase">
            Turma:
          </label>
          <select
            id="filter-class"
            value={selectedClassroom}
            onChange={(e) => setSelectedClassroom(e.target.value)}
            className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 focus:border-indigo-400 focus:outline-none"
          >
            <option value="all">Todas as Turmas</option>
            {classrooms.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filter-device" className="text-xs font-extrabold text-slate-500 uppercase">
            Dispositivo:
          </label>
          <select
            id="filter-device"
            value={selectedDevice}
            onChange={(e) => setSelectedDevice(e.target.value as InputDevice | 'all')}
            className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 focus:border-indigo-400 focus:outline-none"
          >
            <option value="all">Mouse + Touchpad</option>
            <option value="mouse">🖱️ Apenas Mouse</option>
            <option value="touchpad">💻 Apenas Touchpad</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filter-stage" className="text-xs font-extrabold text-slate-500 uppercase">
            Fase:
          </label>
          <select
            id="filter-stage"
            value={selectedStageId}
            onChange={(e) =>
              setSelectedStageId(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 focus:border-indigo-400 focus:outline-none"
          >
            <option value="all">Todas as Fases</option>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                Fase {s.id}: {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 ml-auto flex-wrap">
          {(
            [
              ['accuracy', 'Precisão'],
              ['smoothness', 'Estabilidade'],
              ['score', 'Pontuação'],
              ['duration', 'Tempo'],
            ] as [ComparisonMetric, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                metric === key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Bar Comparison */}
      <BarComparisonChart
        title={metricMeta[metric].title}
        subtitle="Clique em uma criança para abrir a evolução detalhada dela."
        items={chartItems}
        maxValue={maxBarValue}
        barColorClass={metricMeta[metric].color}
        onSelectItem={onInspectChild}
      />

      {/* Mouse vs Touchpad Insight */}
      <InputDeviceComparisonCard
        attempts={classScopedAttempts}
        mode={mode}
        scopeLabel={
          selectedClassroom === 'all' ? 'Todas as turmas' : `Turma ${selectedClassroom}`
        }
      />

      {/* Matrix Heatmap */}
      <ClassStageMatrix
        childrenList={filteredChildren}
        attempts={deviceFilteredAttempts}
        activeChildId={activeChildId}
        onSelectChildForEvolution={onInspectChild}
      />
    </div>
  );
}
