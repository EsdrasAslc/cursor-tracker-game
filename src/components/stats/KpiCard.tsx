import type { ReactNode } from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: ReactNode;
  accentClasses?: string;
}

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  accentClasses = 'bg-indigo-50 text-indigo-600',
}: KpiCardProps) {
  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${accentClasses}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-xs font-bold text-slate-500 truncate">{label}</div>
        <div className="text-2xl font-display font-bold text-slate-800 leading-tight tabular-nums">
          {value}
        </div>
        {sublabel && <div className="text-[11px] font-semibold text-slate-400 truncate">{sublabel}</div>}
      </div>
    </div>
  );
}
