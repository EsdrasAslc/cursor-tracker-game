import type { GameMode, Point } from '../../types/game';

interface CursorMascotProps {
  mode: GameMode;
  position: Point;
  anchorPoint: Point;
  emoji: string;
  isOffTrack: boolean;
  isPlaying: boolean;
  isDragging: boolean;
  isDarkTheme?: boolean;
}

export function CursorMascot({
  mode,
  position,
  anchorPoint,
  emoji,
  isOffTrack,
  isPlaying,
  isDragging,
  isDarkTheme = false,
}: CursorMascotProps) {
  const isDragMode = mode === 'drag';
  const showTether = isPlaying && isOffTrack && (!isDragMode || isDragging);
  const showGrabPrompt = isDragMode && isPlaying && !isDragging;
  const lifted = isDragMode && isDragging;

  return (
    <g className="pointer-events-none select-none">
      {/* Guiding tether back to track when off-track */}
      {showTether && (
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

      {/* Mascot Token */}
      <g transform={`translate(${position.x}, ${position.y})`}>
        {showGrabPrompt && (
          <circle
            r={34}
            fill="rgba(34, 197, 94, 0.28)"
            className="animate-pulse-ring"
            style={{ transformOrigin: '0px 0px' }}
          />
        )}

        <g transform={lifted ? 'scale(1.14)' : 'scale(1)'}>
          <circle
            cx={0}
            cy={0}
            r={25}
            fill={isOffTrack ? '#ffedd5' : lifted ? '#ffffff' : '#ecfdf5'}
            stroke={isOffTrack ? '#f97316' : '#22c55e'}
            strokeWidth={lifted ? 5 : 4}
            filter={
              lifted
                ? 'drop-shadow(0 8px 10px rgba(15, 23, 42, 0.28))'
                : 'drop-shadow(0 4px 6px rgba(15, 23, 42, 0.18))'
            }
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

        {showGrabPrompt && (
          <text
            x={0}
            y={44}
            textAnchor="middle"
            fontSize={12}
            fontWeight={800}
            fill={isDarkTheme ? '#dcfce7' : '#15803d'}
          >
            SEGURE AQUI
          </text>
        )}
      </g>
    </g>
  );
}
