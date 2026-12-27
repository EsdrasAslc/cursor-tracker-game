import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Clock,
  Crosshair,
  Gauge,
  Keyboard,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import type { ChildProfile } from '../../types/game';
import type { KeyboardAttemptRecord } from '../../types/keyboard';
import {
  KEYBOARD_LESSONS,
  KEYBOARD_MINIGAME_META,
  getKeyboardActivityLabel,
} from '../../data/keyboardLessons';
import { formatDuration } from '../../engine/metricsCalculator';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { StarRating } from '../ui/StarRating';
import { KpiCard } from './KpiCard';
import { BarComparisonChart, type BarComparisonItem } from './BarComparisonChart';
import { KeyboardMissedKeysCard } from './KeyboardMissedKeysCard';

type KeyboardComparisonMetric = 'accuracy' | 'speed' | 'stars' | 'duration';

interface KeyboardStatsViewProps {
  childrenList: ChildProfile[];
  attempts: KeyboardAttemptRecord[];
  classrooms: string[];
  activeChild: ChildProfile | null;
  onGoKeyboard: () => void;
}

const MINIGAME_ENTRIES = Object.entries(KEYBOARD_MINIGAME_META);

export function KeyboardStatsView({
  childrenList,
  attempts,
  classrooms,
  activeChild,
  onGoKeyboard,
}: KeyboardStatsViewProps) {
  const [view, setView] = useState<'class' | 'individual'>('class');
  const [inspectedChildId, setInspectedChildId] = useState<string | null>(
    activeChild?.id ?? childrenList[0]?.id ?? null
  );

  // Class comparison filters
  const [selectedClassroom, setSelectedClassroom] = useState<string>('all');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('all');
  const [metric, setMetric] = useState<KeyboardComparisonMetric>('accuracy');

  // Individual filters
  const [individualLessonId, setIndividualLessonId] = useState<string>('all');

  // Overview KPIs
  const overviewStats = useMemo(() => {
    const count = attempts.length;
    if (count === 0) {
      return { avgAccuracy: 0, avgCpm: 0, totalStars: 0 };
    }
    const avgAccuracy = Math.round(attempts.reduce((s, a) => s + a.accuracy, 0) / count);
    const avgCpm = Math.round(attempts.reduce((s, a) => s + a.charsPerMinute, 0) / count);
    const totalStars = attempts.reduce((s, a) => s + a.stars, 0);
    return { avgAccuracy, avgCpm, totalStars };
  }, [attempts]);

  // Filtered class children & attempts
  const filteredChildren = useMemo(() => {
    if (selectedClassroom === 'all') return childrenList;
    return childrenList.filter((c) => c.classroom === selectedClassroom);
  }, [childrenList, selectedClassroom]);

  const classScopedAttempts = useMemo(() => {
    const childIds = new Set(filteredChildren.map((c) => c.id));
    return attempts.filter((a) => childIds.has(a.childId));
  }, [attempts, filteredChildren]);

  const classFilteredAttempts = useMemo(() => {
    if (selectedLessonId === 'all') return classScopedAttempts;
    return classScopedAttempts.filter((a) => a.lessonId === selectedLessonId);
  }, [classScopedAttempts, selectedLessonId]);

  // Bar comparison items
  const chartItems: BarComparisonItem[] = useMemo(() => {
    const rows: BarComparisonItem[] = [];
    for (const child of filteredChildren) {
      const cAttempts = classFilteredAttempts.filter((a) => a.childId === child.id);
      if (cAttempts.length === 0) continue;

      const avgAcc = Math.round(
        cAttempts.reduce((s, a) => s + a.accuracy, 0) / cAttempts.length
      );
      const avgCpm = Math.round(
        cAttempts.reduce((s, a) => s + a.charsPerMinute, 0) / cAttempts.length
      );
      const totalStars = cAttempts.reduce((s, a) => s + a.stars, 0);
      const avgDur = Math.round(
        cAttempts.reduce((s, a) => s + a.durationMs, 0) / cAttempts.length
      );

      let value = avgAcc;
      let displayValue = `${avgAcc}%`;
      if (metric === 'speed') {
        value = avgCpm;
        displayValue = `${avgCpm} l/min`;
      } else if (metric === 'stars') {
        value = totalStars;
        displayValue = `${totalStars} ⭐`;
      } else if (metric === 'duration') {
        value = Math.round(avgDur / 100) / 10;
        displayValue = formatDuration(avgDur);
      }

      rows.push({
        id: child.id,
        label: child.name,
        sublabel: `${child.classroom} · ${cAttempts.length} ${
          cAttempts.length === 1 ? 'atividade' : 'atividades'
        }`,
        avatarEmoji: child.avatarEmoji,
        avatarColor: child.avatarColor,
        value,
        displayValue,
        isHighlighted: child.id === activeChild?.id,
      });
    }

    return rows.sort((a, b) => (metric === 'duration' ? a.value - b.value : b.value - a.value));
  }, [filteredChildren, classFilteredAttempts, metric, activeChild?.id]);

  const maxBarValue = useMemo(() => {
    if (metric === 'accuracy') return 100;
    return Math.max(5, ...chartItems.map((i) => i.value));
  }, [metric, chartItems]);

  const metricMeta: Record<KeyboardComparisonMetric, { title: string; color: string }> = {
    accuracy: {
      title: 'Comparativo de Precisão no Teclado (%)',
      color: 'from-emerald-400 to-teal-500',
    },
    speed: {
      title: 'Comparativo de Ritmo Médio (letras/min)',
      color: 'from-indigo-500 to-violet-500',
    },
    stars: {
      title: 'Total de Estrelas Conquistadas no Teclado',
      color: 'from-amber-400 to-orange-500',
    },
    duration: {
      title: 'Tempo Médio por Lição (menor é mais rápido)',
      color: 'from-sky-400 to-blue-500',
    },
  };

  // Individual view data
  const currentChild = useMemo(
    () => childrenList.find((c) => c.id === inspectedChildId) ?? childrenList[0] ?? null,
    [childrenList, inspectedChildId]
  );

  const allChildAttempts = useMemo(() => {
    if (!currentChild) return [];
    return attempts
      .filter((a) => a.childId === currentChild.id)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [attempts, currentChild]);

  const individualAttempts = useMemo(() => {
    if (individualLessonId === 'all') return allChildAttempts;
    return allChildAttempts.filter((a) => a.lessonId === individualLessonId);
  }, [allChildAttempts, individualLessonId]);

  const individualStats = useMemo(() => {
    const count = individualAttempts.length;
    const uniqueLessons = new Set(allChildAttempts.map((a) => a.lessonId)).size;
    if (count === 0) {
      return { avgAccuracy: 0, avgCpm: 0, avgDuration: 0, uniqueLessons };
    }
    return {
      avgAccuracy: Math.round(individualAttempts.reduce((s, a) => s + a.accuracy, 0) / count),
      avgCpm: Math.round(individualAttempts.reduce((s, a) => s + a.charsPerMinute, 0) / count),
      avgDuration: Math.round(individualAttempts.reduce((s, a) => s + a.durationMs, 0) / count),
      uniqueLessons,
    };
  }, [individualAttempts, allChildAttempts]);

  // Simple SVG chart points for individual accuracy evolution
  const chartPoints = useMemo(() => {
    const recent = individualAttempts.slice(-16);
    if (recent.length === 0) return { points: '', coords: [] as { x: number; y: number; a: KeyboardAttemptRecord }[] };
    const width = 640;
    const height = 180;
    const padX = 28;
    const padY = 22;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const coords = recent.map((a, idx) => {
      const x =
        recent.length === 1 ? width / 2 : padX + (idx / (recent.length - 1)) * usableW;
      const y = padY + (1 - Math.max(0, Math.min(100, a.accuracy)) / 100) * usableH;
      return { x, y, a };
    });

    const points = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    return { points, coords };
  }, [individualAttempts]);

  const accuracyDelta = useMemo(() => {
    if (individualAttempts.length < 2) return null;
    const first = individualAttempts[0];
    const last = individualAttempts[individualAttempts.length - 1];
    return last.accuracy - first.accuracy;
  }, [individualAttempts]);

  return (
    <div className="space-y-6">
      {/* Top Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Atividades no Teclado"
          value={attempts.length}
          sublabel={`${KEYBOARD_LESSONS.length} lições disponíveis`}
          icon={<Keyboard className="w-6 h-6" />}
          accentClasses="bg-indigo-50 text-indigo-600"
        />
        <KpiCard
          label="Precisão Média"
          value={`${overviewStats.avgAccuracy}%`}
          sublabel="Acertos no QWERTY"
          icon={<TrendingUp className="w-6 h-6" />}
          accentClasses="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Ritmo Médio"
          value={`${overviewStats.avgCpm} l/min`}
          sublabel="Letras por minuto"
          icon={<Gauge className="w-6 h-6" />}
          accentClasses="bg-sky-50 text-sky-600"
        />
        <KpiCard
          label="Estrelas no Teclado"
          value={overviewStats.totalStars}
          sublabel="Total acumulado"
          icon={<Star className="w-6 h-6" />}
          accentClasses="bg-amber-50 text-amber-600"
        />
      </div>

      {attempts.length === 0 ? (
        <EmptyState
          emoji="⌨️"
          title="Nenhuma atividade de teclado registrada ainda"
          description="Complete a primeira lição na aba Teclado para acompanhar a precisão, o ritmo de digitação e quais teclas precisam de reforço!"
          action={
            <Button variant="success" onClick={onGoKeyboard} icon={<Keyboard className="w-4 h-4" />}>
              Ir para Oficina de Teclado
            </Button>
          }
        />
      ) : (
        <>
          {/* Sub-view Switcher */}
          <div className="inline-flex bg-white p-1.5 rounded-2xl border-2 border-slate-200/80 shadow-sm">
            <button
              type="button"
              onClick={() => setView('class')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                view === 'class'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Comparação da Turma</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!inspectedChildId && activeChild) {
                  setInspectedChildId(activeChild.id);
                }
                setView('individual');
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                view === 'individual'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Evolução Individual</span>
            </button>
          </div>

          {view === 'class' ? (
            <div className="space-y-5">
              {/* Filter Bar */}
              <div className="bg-white rounded-2xl border-2 border-slate-200/80 p-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="kb-filter-class"
                    className="text-xs font-extrabold text-slate-500 uppercase"
                  >
                    Turma:
                  </label>
                  <select
                    id="kb-filter-class"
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
                  <label
                    htmlFor="kb-filter-lesson"
                    className="text-xs font-extrabold text-slate-500 uppercase"
                  >
                    Lição:
                  </label>
                  <select
                    id="kb-filter-lesson"
                    value={selectedLessonId}
                    onChange={(e) => setSelectedLessonId(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 focus:border-indigo-400 focus:outline-none"
                  >
                    <option value="all">Todas as Atividades</option>
                    {KEYBOARD_LESSONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        Lição {l.order}: {l.title}
                      </option>
                    ))}
                    {MINIGAME_ENTRIES.map(([id, meta]) => (
                      <option key={id} value={id}>
                        {meta.emoji} Minigame: {meta.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 ml-auto flex-wrap">
                  {(
                    [
                      ['accuracy', 'Precisão'],
                      ['speed', 'Ritmo'],
                      ['stars', 'Estrelas'],
                      ['duration', 'Tempo'],
                    ] as [KeyboardComparisonMetric, string][]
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
                subtitle="Clique em uma criança para abrir a evolução detalhada dela no teclado."
                items={chartItems}
                maxValue={maxBarValue}
                barColorClass={metricMeta[metric].color}
                onSelectItem={(childId) => {
                  setInspectedChildId(childId);
                  setView('individual');
                }}
              />

              {/* Missed Keys Heatmap */}
              <KeyboardMissedKeysCard
                attempts={classFilteredAttempts}
                scopeLabel={
                  selectedClassroom === 'all'
                    ? 'Todas as turmas'
                    : `Turma ${selectedClassroom}`
                }
              />

              {/* Class x Lessons Matrix */}
              <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm space-y-3">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-800">
                    Matriz da Turma × Lições QWERTY
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">
                    Melhor precisão e estrelas conquistadas por criança em cada lição.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-slate-100 text-[11px] font-extrabold uppercase text-slate-400">
                        <th className="py-2.5 pr-3">Criança</th>
                        {KEYBOARD_LESSONS.map((lesson) => (
                          <th
                            key={lesson.id}
                            className="py-2.5 px-2 text-center whitespace-nowrap"
                            title={lesson.title}
                          >
                            <span className="text-base block">{lesson.emoji}</span>
                            <span>L{lesson.order}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredChildren.map((child) => (
                        <tr
                          key={child.id}
                          onClick={() => {
                            setInspectedChildId(child.id);
                            setView('individual');
                          }}
                          className={`cursor-pointer transition-colors ${
                            child.id === activeChild?.id
                              ? 'bg-indigo-50/50 hover:bg-indigo-50'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-sm shrink-0"
                                style={{
                                  backgroundColor: `${child.avatarColor}22`,
                                  border: `2px solid ${child.avatarColor}`,
                                }}
                              >
                                {child.avatarEmoji}
                              </span>
                              <div>
                                <div className="text-xs sm:text-sm font-extrabold text-slate-800">
                                  {child.name}
                                </div>
                                <div className="text-[10px] font-semibold text-slate-400">
                                  {child.classroom}
                                </div>
                              </div>
                            </div>
                          </td>
                          {KEYBOARD_LESSONS.map((lesson) => {
                            const matching = classScopedAttempts.filter(
                              (a) => a.childId === child.id && a.lessonId === lesson.id
                            );
                            const best =
                              matching.length > 0
                                ? matching.reduce((b, c) =>
                                    c.accuracy > b.accuracy ? c : b
                                  )
                                : null;

                            return (
                              <td key={lesson.id} className="py-2 px-1.5 text-center">
                                {best ? (
                                  <div
                                    className={`inline-flex flex-col items-center px-2 py-1 rounded-xl text-[11px] font-extrabold ${
                                      best.accuracy >= 92
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : best.accuracy >= 75
                                          ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                                    }`}
                                  >
                                    <span>{best.accuracy}%</span>
                                    <span className="text-[10px]">
                                      {'⭐'.repeat(best.stars)}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-xs font-bold text-slate-300">—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : currentChild ? (
            <div className="space-y-5">
              {/* Individual Selector Bar */}
              <div className="bg-white rounded-2xl border-2 border-slate-200/80 p-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="kb-select-child"
                    className="text-xs font-extrabold text-slate-500 uppercase"
                  >
                    Criança:
                  </label>
                  <select
                    id="kb-select-child"
                    value={currentChild.id}
                    onChange={(e) => setInspectedChildId(e.target.value)}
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
                  <label
                    htmlFor="kb-select-lesson-child"
                    className="text-xs font-extrabold text-slate-500 uppercase"
                  >
                    Filtrar Lição:
                  </label>
                  <select
                    id="kb-select-lesson-child"
                    value={individualLessonId}
                    onChange={(e) => setIndividualLessonId(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 focus:border-indigo-400 focus:outline-none"
                  >
                    <option value="all">
                      Todas as Atividades ({allChildAttempts.length} registros)
                    </option>
                    {KEYBOARD_LESSONS.map((l) => {
                      const count = allChildAttempts.filter((a) => a.lessonId === l.id).length;
                      return (
                        <option key={l.id} value={l.id}>
                          Lição {l.order}: {l.title} ({count})
                        </option>
                      );
                    })}
                    {MINIGAME_ENTRIES.map(([id, meta]) => {
                      const count = allChildAttempts.filter((a) => a.lessonId === id).length;
                      return (
                        <option key={id} value={id}>
                          {meta.emoji} Minigame: {meta.title} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Individual KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <KpiCard
                  label="Lições Concluídas"
                  value={`${individualStats.uniqueLessons}/${KEYBOARD_LESSONS.length}`}
                  sublabel={`${individualAttempts.length} no filtro`}
                  icon={<BookOpen className="w-6 h-6" />}
                  accentClasses="bg-indigo-50 text-indigo-600"
                />
                <KpiCard
                  label="Precisão Média"
                  value={`${individualStats.avgAccuracy}%`}
                  sublabel="Teclas acertadas"
                  icon={<Crosshair className="w-6 h-6" />}
                  accentClasses="bg-emerald-50 text-emerald-600"
                />
                <KpiCard
                  label="Ritmo Médio"
                  value={`${individualStats.avgCpm} l/min`}
                  sublabel="Velocidade de digitação"
                  icon={<Award className="w-6 h-6" />}
                  accentClasses="bg-amber-50 text-amber-600"
                />
                <KpiCard
                  label="Tempo Médio"
                  value={formatDuration(individualStats.avgDuration)}
                  sublabel="Por lição"
                  icon={<Clock className="w-6 h-6" />}
                  accentClasses="bg-sky-50 text-sky-600"
                />
              </div>

              {/* Evolution Line Chart */}
              <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-800">
                      Evolução da Precisão — {currentChild.name}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500">
                      Acompanhamento das últimas {Math.min(16, individualAttempts.length)}{' '}
                      atividades no teclado
                    </p>
                  </div>
                  {accuracyDelta !== null && (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                        accuracyDelta >= 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {accuracyDelta >= 0 ? `+${accuracyDelta}%` : `${accuracyDelta}%`} desde a 1ª
                      tentativa
                    </span>
                  )}
                </div>

                {individualAttempts.length === 0 ? (
                  <p className="text-sm font-semibold text-slate-400 py-8 text-center">
                    Nenhuma tentativa registrada para esta criança neste filtro ainda.
                  </p>
                ) : (
                  <div className="w-full overflow-x-auto">
                    <svg
                      viewBox="0 0 640 190"
                      className="w-full min-w-[420px] h-48"
                      role="img"
                      aria-label={`Gráfico de evolução da precisão no teclado de ${currentChild.name}`}
                    >
                      {[0, 50, 100].map((val) => {
                        const y = 22 + (1 - val / 100) * (180 - 44);
                        return (
                          <g key={val}>
                            <line
                              x1="28"
                              y1={y}
                              x2="612"
                              y2={y}
                              stroke="#e2e8f0"
                              strokeDasharray="4 4"
                            />
                            <text
                              x="4"
                              y={y + 4}
                              fontSize="10"
                              fontWeight="700"
                              fill="#94a3b8"
                            >
                              {val}%
                            </text>
                          </g>
                        );
                      })}
                      {chartPoints.coords.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#6366f1"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={chartPoints.points}
                        />
                      )}
                      {chartPoints.coords.map(({ x, y, a }, idx) => (
                        <g key={a.id}>
                          <circle
                            cx={x}
                            cy={y}
                            r="5.5"
                            fill="#ffffff"
                            stroke="#6366f1"
                            strokeWidth="3"
                          />
                          <title>
                            Tentativa #{idx + 1}: {a.accuracy}% precisão • {a.charsPerMinute} l/min
                          </title>
                        </g>
                      ))}
                    </svg>
                  </div>
                )}
              </div>

              {/* Individual Missed Keys Heatmap */}
              <KeyboardMissedKeysCard
                attempts={individualAttempts}
                scopeLabel={currentChild.name}
              />

              {/* Individual Attempt History Table */}
              <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm space-y-3">
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-800">
                    Histórico de Atividades no Teclado
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">
                    Registro cronológico das tentativas mais recentes
                  </p>
                </div>

                {individualAttempts.length === 0 ? (
                  <p className="text-sm font-semibold text-slate-400 py-6 text-center">
                    Nenhuma tentativa encontrada.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b-2 border-slate-100 text-[11px] font-extrabold uppercase text-slate-400">
                          <th className="py-2.5 pr-3">Data</th>
                          <th className="py-2.5 px-3">Lição</th>
                          <th className="py-2.5 px-3 text-center">Precisão</th>
                          <th className="py-2.5 px-3 text-center">Ritmo</th>
                          <th className="py-2.5 px-3 text-center">Erros</th>
                          <th className="py-2.5 px-3 text-center">Tempo</th>
                          <th className="py-2.5 pl-3 text-right">Estrelas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {[...individualAttempts].reverse().map((a) => {
                          const activity = getKeyboardActivityLabel(a.lessonId);
                          return (
                            <tr key={a.id} className="hover:bg-slate-50">
                              <td className="py-2.5 pr-3 text-xs font-semibold text-slate-500 whitespace-nowrap">
                                {new Date(a.timestamp).toLocaleString('pt-BR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </td>
                              <td className="py-2.5 px-3 font-bold text-slate-700 whitespace-nowrap">
                                {activity.emoji} {activity.title}
                              </td>
                              <td className="py-2.5 px-3 text-center font-extrabold text-emerald-600 tabular-nums">
                                {a.accuracy}%
                              </td>
                              <td className="py-2.5 px-3 text-center font-bold text-indigo-600 tabular-nums">
                                {a.charsPerMinute} l/min
                              </td>
                              <td className="py-2.5 px-3 text-center font-bold text-slate-600 tabular-nums">
                                {a.mistakes}
                              </td>
                              <td className="py-2.5 px-3 text-center font-semibold text-slate-500 tabular-nums">
                                {formatDuration(a.durationMs)}
                              </td>
                              <td className="py-2.5 pl-3 text-right">
                                <StarRating stars={a.stars} size="sm" />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
