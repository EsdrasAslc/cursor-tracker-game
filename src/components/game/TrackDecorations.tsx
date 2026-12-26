import type { StageDecoration } from '../../types/game';

interface TrackDecorationsProps {
  decorations: StageDecoration[];
}

export function TrackDecorations({ decorations }: TrackDecorationsProps) {
  return (
    <g className="pointer-events-none select-none" aria-hidden="true">
      {decorations.map((item, idx) => {
        const animClass =
          item.animate === 'float'
            ? 'animate-float-slow'
            : item.animate === 'wiggle'
              ? 'animate-wiggle'
              : '';
        return (
          <g
            key={`${item.emoji}-${idx}`}
            transform={`translate(${item.x}, ${item.y})`}
            opacity={item.opacity ?? 0.92}
          >
            <text
              x={0}
              y={0}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={item.size}
              className={animClass}
              style={{
                transformOrigin: 'center',
                animationDelay: `${idx * 240}ms`,
              }}
            >
              {item.emoji}
            </text>
          </g>
        );
      })}
    </g>
  );
}
