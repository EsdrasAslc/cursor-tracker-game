import { Users } from 'lucide-react';
import type { ChildProfile } from '../../types/game';

interface ActiveChildBadgeProps {
  child: ChildProfile | null;
  totalStars?: number;
  onSwitchChild: () => void;
}

export function ActiveChildBadge({
  child,
  totalStars = 0,
  onSwitchChild,
}: ActiveChildBadgeProps) {
  if (!child) {
    return (
      <button
        type="button"
        onClick={onSwitchChild}
        className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-sm transition-colors cursor-pointer border-2 border-amber-300"
      >
        <Users className="w-4 h-4" />
        <span>Escolher Criança</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onSwitchChild}
      title="Clique para trocar de criança ou cadastrar uma nova"
      className="group flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-2xl bg-white hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-300 shadow-sm transition-all cursor-pointer"
    >
      <span
        className="w-9 h-9 rounded-xl flex items-center justify-center text-xl shadow-inner shrink-0"
        style={{ backgroundColor: `${child.avatarColor}25`, border: `2px solid ${child.avatarColor}` }}
      >
        {child.avatarEmoji}
      </span>
      <div className="text-left leading-tight hidden sm:block">
        <div className="text-sm font-extrabold text-slate-800 group-hover:text-indigo-700 flex items-center gap-1.5">
          <span className="max-w-[120px] truncate">{child.name}</span>
          <span className="text-xs font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
            ⭐ {totalStars}
          </span>
        </div>
        <div className="text-[11px] font-semibold text-slate-400">
          {child.classroom} · Trocar
        </div>
      </div>
      <Users className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 sm:hidden" />
    </button>
  );
}
