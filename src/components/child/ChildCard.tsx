import { CheckCircle2, Trash2 } from 'lucide-react';
import type { ChildStatsSummary } from '../../hooks/useGameData';

interface ChildCardProps {
  summary: ChildStatsSummary;
  isActive: boolean;
  onSelect: (childId: string) => void;
  onDelete?: (childId: string) => void;
}

export function ChildCard({ summary, isActive, onSelect, onDelete }: ChildCardProps) {
  const { child, totalStars, totalAttempts, byMode } = summary;

  return (
    <div
      className={`relative group flex items-center gap-3.5 p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
        isActive
          ? 'bg-indigo-50/80 border-indigo-400 shadow-sm'
          : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-indigo-200'
      }`}
      onClick={() => onSelect(child.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(child.id);
        }
      }}
    >
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-inner"
        style={{
          backgroundColor: `${child.avatarColor}22`,
          border: `2px solid ${child.avatarColor}`,
        }}
      >
        {child.avatarEmoji}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-display font-bold text-slate-800 truncate">{child.name}</h4>
          {isActive && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
        </div>
        <p className="text-xs font-semibold text-slate-500">{child.classroom}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs font-bold text-slate-600">
          <span>⭐ {totalStars}</span>
          <span title="Fases concluídas no modo Apenas Traçado">
            🖱️ {byMode.trace.completedStagesCount}/10
          </span>
          <span title="Fases concluídas no modo Pegar e Arrastar">
            ✊ {byMode.drag.completedStagesCount}/10
          </span>
          {totalAttempts > 0 && (
            <span className="text-slate-400">{totalAttempts} jogadas</span>
          )}
        </div>
      </div>

      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(child.id);
          }}
          title="Remover perfil"
          aria-label={`Remover ${child.name}`}
          className="p-2 rounded-xl text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
