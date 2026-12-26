export interface BarComparisonItem {
  id: string;
  label: string;
  sublabel: string;
  avatarEmoji: string;
  avatarColor: string;
  value: number;
  displayValue: string;
  isHighlighted?: boolean;
}

interface BarComparisonChartProps {
  title: string;
  subtitle: string;
  items: BarComparisonItem[];
  maxValue: number;
  barColorClass?: string;
  onSelectItem?: (id: string) => void;
}

export function BarComparisonChart({
  title,
  subtitle,
  items,
  maxValue,
  barColorClass = 'from-indigo-500 to-violet-500',
  onSelectItem,
}: BarComparisonChartProps) {
  const safeMax = Math.max(1, maxValue);

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="font-display font-bold text-lg text-slate-800">{title}</h3>
        <p className="text-xs font-semibold text-slate-500">{subtitle}</p>
      </div>

      {items.length === 0 ? (
        <p className="text-sm font-semibold text-slate-400 py-8 text-center">
          Nenhuma jogada registrada para este filtro ainda.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => {
            const pct = Math.max(4, Math.min(100, Math.round((item.value / safeMax) * 100)));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem?.(item.id)}
                className={`w-full text-left p-2.5 rounded-2xl transition-colors cursor-pointer ${
                  item.isHighlighted
                    ? 'bg-indigo-50/80 ring-2 ring-indigo-200'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-extrabold text-slate-400 w-5 text-center">
                      #{index + 1}
                    </span>
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{
                        backgroundColor: `${item.avatarColor}22`,
                        border: `2px solid ${item.avatarColor}`,
                      }}
                    >
                      {item.avatarEmoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-800 truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-400 truncate">
                        {item.sublabel}
                      </div>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-slate-800 tabular-nums shrink-0">
                    {item.displayValue}
                  </span>
                </div>

                <div className="h-3 bg-slate-100 rounded-full overflow-hidden ml-7">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${barColorClass} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
