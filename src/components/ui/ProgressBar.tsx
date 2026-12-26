interface ProgressBarProps {
  value: number; // 0..100
  colorClass?: string;
  heightClass?: string;
  showLabel?: boolean;
}

export function ProgressBar({
  value,
  colorClass = 'bg-gradient-to-r from-emerald-400 to-teal-500',
  heightClass = 'h-3',
  showLabel = false,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="flex items-center gap-2.5 w-full">
      <div className={`flex-1 bg-slate-200/80 rounded-full overflow-hidden ${heightClass}`}>
        <div
          className={`h-full rounded-full transition-all duration-200 ease-out ${colorClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-extrabold text-slate-600 tabular-nums w-9 text-right">
          {clamped}%
        </span>
      )}
    </div>
  );
}
