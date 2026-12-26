import { useState } from 'react';
import {
  Download,
  Gamepad2,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AttemptRecord, ChildProfile } from '../../types/game';
import { buildCsvReport } from '../../services/storageService';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { KpiCard } from './KpiCard';
import { ClassComparisonView } from './ClassComparisonView';
import { ChildEvolutionView } from './ChildEvolutionView';

interface StatsDashboardProps {
  childrenList: ChildProfile[];
  attempts: AttemptRecord[];
  classrooms: string[];
  activeChild: ChildProfile | null;
  onGoPlay: () => void;
  onOpenChildSelector: () => void;
}

export function StatsDashboard({
  childrenList,
  attempts,
  classrooms,
  activeChild,
  onGoPlay,
  onOpenChildSelector,
}: StatsDashboardProps) {
  const [view, setView] = useState<'class' | 'individual'>('class');
  const [inspectedChildId, setInspectedChildId] = useState<string | null>(
    activeChild?.id ?? childrenList[0]?.id ?? null
  );

  const handleExportCsv = () => {
    const csv = buildCsvReport(childrenList, attempts);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-trilha-magica-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const overallAccuracy =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, a) => s + a.accuracy, 0) / attempts.length)
      : 0;
  const totalStarsEarned = attempts.reduce((s, a) => s + a.stars, 0);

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
            Compare o desempenho entre as crianças da turma e acompanhe o progresso individual a cada jogada.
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
          {attempts.length > 0 && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleExportCsv}
              icon={<Download className="w-4 h-4" />}
            >
              Exportar CSV
            </Button>
          )}
        </div>
      </div>

      {/* Top Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Crianças na Turma"
          value={childrenList.length}
          sublabel={`${classrooms.length || 1} ${classrooms.length === 1 ? 'turma' : 'turmas'}`}
          icon={<Users className="w-6 h-6" />}
          accentClasses="bg-indigo-50 text-indigo-600"
        />
        <KpiCard
          label="Jogadas Concluídas"
          value={attempts.length}
          sublabel="Todas as fases"
          icon={<Gamepad2 className="w-6 h-6" />}
          accentClasses="bg-sky-50 text-sky-600"
        />
        <KpiCard
          label="Precisão Média Geral"
          value={`${overallAccuracy}%`}
          sublabel="Média da turma"
          icon={<TrendingUp className="w-6 h-6" />}
          accentClasses="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Estrelas Coletadas"
          value={totalStarsEarned}
          sublabel="Somatório geral"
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

      {attempts.length === 0 ? (
        <EmptyState
          emoji="🎮"
          title="Pronto para a primeira jogada!"
          description="As crianças já estão cadastradas, mas ainda não há fases concluídas. Vamos jogar a Fase 1 (Tutorial)!"
          action={
            <Button variant="success" onClick={onGoPlay} icon={<Gamepad2 className="w-4 h-4" />}>
              Ir para as Fases
            </Button>
          }
        />
      ) : view === 'class' ? (
        <ClassComparisonView
          childrenList={childrenList}
          attempts={attempts}
          classrooms={classrooms}
          activeChildId={activeChild?.id ?? null}
          onInspectChild={(childId) => {
            setInspectedChildId(childId);
            setView('individual');
          }}
        />
      ) : (
        <ChildEvolutionView
          childrenList={childrenList}
          attempts={attempts}
          selectedChildId={inspectedChildId ?? activeChild?.id ?? childrenList[0]?.id ?? null}
          onSelectChildId={setInspectedChildId}
        />
      )}
    </section>
  );
}
