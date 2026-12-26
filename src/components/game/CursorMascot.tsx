import type { Point } from '../../types/game';

interface CursorMascotProps {
  position: Point;
  anchorPoint: Point;
  emoji: string;
  isOffTrack: boolean;
  isPlaying: boolean;
}

export function CursorMascot({
  position,
  anchorPoint,
  emoji,
  isOffTrack,
  isPlaying,
}: CursorMascotProps) {
  return (
    <g className="pointer-events-none select-none">
      {/* Guiding tether back to track when off-track */}
      {isPlaying && isOffTrack && (
        <g>
          <line
            x1={position.x}
            y1={position.y}
            x2={anchorPoint.x}
            y2={anchorPoint.y}
            stroke="#f97316"
            strokeWidth={4}
            strokeDasharray="8 6"
            strokeLinecap="round"
            opacity={0.9}
          />
          <circle
            cx={anchorPoint.x}
            cy={anchorPoint.y}
            r={18}
            fill="rgba(249, 115, 22, 0.25)"
            stroke="#f97316"
            strokeWidth={3}
          />
        </g>
      )}

      {/* Mascot Bubble */}
      <g transform={`translate(${position.x}, ${position.y})`}>
        <circle
          cx={0}
          cy={0}
          r={24}
          fill={isOffTrack ? '#ffedd5' : '#ffffff'}
          stroke={isOffTrack ? '#f97316' : '#22c55e'}
          strokeWidth={4}
          filter="drop-shadow(0 4px 6px rgba(15, 23, 42, 0.2))"
        />
        <text
          x={0}
          y={1}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={24}
        >
          {emoji}
        </text>
      </g>
    </g>
  );
}
