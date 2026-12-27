import { useMemo, useState } from 'react';
import {
  Download,
  Gamepad2,
  Keyboard,
  MousePointer2,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AttemptRecord, ChildProfile, GameMode } from '../../types/game';
import type { KeyboardAttemptRecord } from '../../types/keyboard';
import { buildCsvReport } from '../../services/storageService';
import { buildKeyboardCsvReport } from '../../services/keyboardStorage';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { ModeSwitcher } from '../game/ModeSwitcher';
import { KpiCard } from './KpiCard';
import { ClassComparisonView } from './ClassComparisonView';
import { ChildEvolutionView } from './ChildEvolutionView';
import { KeyboardStatsView } from './KeyboardStatsView';

interface StatsDashboardProps {
  childrenList: ChildProfile[];
  attempts: AttemptRecord[];
  keyboardAttempts?: KeyboardAttemptRecord[];
  classrooms: string[];
  activeChild: ChildProfile | null;
  initialMode?: GameMode;
  onGoPlay: () => void;
  onGoKeyboard?: () => void;
  onOpenChildSelector: () => void;
}

export function StatsDashboard({
  childrenList,
  attempts,
  keyboardAttempts = [],
  classrooms,
  activeChild,
  initialMode = 'trace',
  onGoPlay,
  onGoKeyboard,
  onOpenChildSelector,
}: StatsDashboardProps) {
  const [activityArea, setActivityArea] = useState<'pointer' | 'keyboard'>('pointer');
  const [selectedMode, setSelectedMode] = useState<GameMode>(initialMode);
  const [view, setView] = useState<'class' | 'individual'>('class');
  const [inspectedChildId, setInspectedChildId] = useState<string | null>(
    activeChild?.id ?? childrenList[0]?.id ?? null
  );

  // Separate attempts strictly by the selected minigame mode
  const modeAttempts = useMemo(
    () => attempts.filter((a) => a.mode === selectedMode),
    [attempts, selectedMode]
  );

  const handleExportCsv = () => {
    const isKeyboard = activityArea === 'keyboard';
    const csv = isKeyboard
      ? buildKeyboardCsvReport(childrenList, keyboardAttempts)
      : buildCsvReport(childrenList, attempts);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${
      isKeyboard ? 'relatorio-teclado-qwerty' : 'relatorio-trilha-magica'
    }-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const overallAccuracy =
    modeAttempts.length > 0
      ? Math.round(modeAttempts.reduce((s, a) => s + a.accuracy, 0) / modeAttempts.length)
      : 0;
  const totalStarsEarned = modeAttempts.reduce((s, a) => s + a.stars, 0);
  const modeLabel = selectedMode === 'drag' ? 'Pegar e Arrastar' : 'Apenas Traçado';

  if (childrenList.length === 0) {
    return (
      <EmptyState
        emoji="📊"
        title="Nenhuma estatística registrada ainda"
        description="Cadastre uma criança e jogue a primeira fase para começar a acompanhar a evolução motora individual e da turma!"
        action={
          <Button variant="primary" onClick={onOpenChildSelector} icon={<Users className="w-4 h-4" />}>
            Cadastrar Primeira Criança
          </Button>
        }
      />
    );
  }

  return (
    <section className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-800">
            Painel de Estatísticas e Evolução
          </h2>
          <p className="text-sm font-semibold text-slate-500">
            Cada modo possui estatísticas e conclusões próprias, com análise separada entre Mouse e Touchpad.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenChildSelector}
            icon={<Users className="w-4 h-4" />}
          >
            Gerenciar Crianças
          </Button>
          {(activityArea === 'keyboard' ? keyboardAttempts.length > 0 : attempts.length > 0) && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleExportCsv}
              icon={<Download className="w-4 h-4" />}
            >
              {activityArea === 'keyboard' ? 'Exportar CSV (Teclado)' : 'Exportar CSV'}
            </Button>
          )}
        </div>
      </div>

      {/* Activity Area Switcher: Pointer (Mouse/Touchpad) vs Keyboard QWERTY */}
      <div className="inline-flex flex-wrap bg-white p-1.5 rounded-2xl border-2 border-slate-200/80 shadow-sm gap-1">
        <button
          type="button"
          onClick={() => setActivityArea('pointer')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
            activityArea === 'pointer'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MousePointer2 className="w-4 h-4" />
          <span>Mouse e Touchpad</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] ${
              activityArea === 'pointer'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {attempts.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActivityArea('keyboard')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
            activityArea === 'keyboard'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          <span>Teclado QWERTY</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] ${
              activityArea === 'keyboard'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {keyboardAttempts.length}
          </span>
        </button>
      </div>

      {activityArea === 'keyboard' ? (
        <KeyboardStatsView
          childrenList={childrenList}
          attempts={keyboardAttempts}
          classrooms={classrooms}
          activeChild={activeChild}
          onGoKeyboard={onGoKeyboard ?? onGoPlay}
        />
      ) : (
        <>
          {/* Prominent Mode Switcher for Distinct Mode Statistics */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 px-1">
              Estatísticas do Modo
            </div>
            <ModeSwitcher mode={selectedMode} onChange={setSelectedMode} variant="cards" />
          </div>

      {/* Top Overview KPIs (scoped to selected mode) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Crianças na Turma"
          value={childrenList.length}
          sublabel={`${classrooms.length || 1} ${classrooms.length === 1 ? 'turma' : 'turmas'}`}
          icon={<Users className="w-6 h-6" />}
          accentClasses="bg-indigo-50 text-indigo-600"
        />
        <KpiCard
          label="Jogadas no Modo"
          value={modeAttempts.length}
          sublabel={modeLabel}
          icon={<Gamepad2 className="w-6 h-6" />}
          accentClasses="bg-sky-50 text-sky-600"
        />
        <KpiCard
          label="Precisão Média"
          value={`${overallAccuracy}%`}
          sublabel={modeLabel}
          icon={<TrendingUp className="w-6 h-6" />}
          accentClasses="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Estrelas Coletadas"
          value={totalStarsEarned}
          sublabel={modeLabel}
          icon={<Star className="w-6 h-6" />}
          accentClasses="bg-amber-50 text-amber-600"
        />
      </div>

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

      {modeAttempts.length === 0 ? (
        <EmptyState
          emoji={selectedMode === 'drag' ? '✊' : '🖱️'}
          title={`Nenhuma jogada no modo ${modeLabel} ainda`}
          description={`As estatísticas de ${modeLabel} são separadas do outro modo. Jogue a primeira fase neste modo para começar a acompanhar a evolução!`}
          action={
            <Button variant="success" onClick={onGoPlay} icon={<Gamepad2 className="w-4 h-4" />}>
              Ir para as Fases
            </Button>
          }
        />
      ) : view === 'class' ? (
        <ClassComparisonView
          mode={selectedMode}
          childrenList={childrenList}
          attempts={modeAttempts}
          classrooms={classrooms}
          activeChildId={activeChild?.id ?? null}
          onInspectChild={(childId) => {
            setInspectedChildId(childId);
            setView('individual');
          }}
        />
      ) : (
        <ChildEvolutionView
          mode={selectedMode}
          childrenList={childrenList}
          attempts={modeAttempts}
          selectedChildId={inspectedChildId ?? activeChild?.id ?? childrenList[0]?.id ?? null}
          onSelectChildId={setInspectedChildId}
        />
      )}
        </>
      )}
    </section>
  );
}
