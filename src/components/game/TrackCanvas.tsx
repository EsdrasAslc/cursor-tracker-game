import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { GamePhase, LiveGameMetrics, Point, StageDefinition } from '../../types/game';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  getPointAtFraction,
  pointsToSvgPath,
} from '../../engine/pathMath';
import { TrackDecorations } from './TrackDecorations';
import { CursorMascot } from './CursorMascot';

interface TrackCanvasProps {
  stage: StageDefinition;
  phase: GamePhase;
  currentIndex: number;
  cursorPoint: Point | null;
  userTrail: Point[];
  metrics: LiveGameMetrics;
  onPointerPosition: (point: Point) => void;
}

export function TrackCanvas({
  stage,
  phase,
  currentIndex,
  cursorPoint,
  userTrail,
  metrics,
  onPointerPosition,
}: TrackCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [demoFraction, setDemoFraction] = useState(0);

  // Tutorial animated demo hand gliding along the track during idle state
  useEffect(() => {
    if (!stage.isTutorial || phase !== 'idle') return;
    let rafId = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const cycle = ((now - start) % 2800) / 2800;
      setDemoFraction(cycle);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [stage.isTutorial, phase]);

  const fullPathD = useMemo(() => pointsToSvgPath(stage.points), [stage.points]);

  const completedPathD = useMemo(() => {
    if (currentIndex <= 0) return '';
    return pointsToSvgPath(stage.points.slice(0, currentIndex + 1));
  }, [stage.points, currentIndex]);

  const userTrailD = useMemo(() => pointsToSvgPath(userTrail), [userTrail]);

  const startPoint = stage.points[0];
  const goalPoint = stage.points[stage.points.length - 1];
  const anchorPoint = stage.points[Math.min(currentIndex, stage.points.length - 1)];
  const demoPoint = getPointAtFraction(stage.points, demoFraction);

  const handlePointer = (e: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = ((e.clientX - rect.left) / rect.width) * ARENA_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * ARENA_HEIGHT;
    onPointerPosition({ x, y });
  };

  const borderGlowClass =
    phase === 'playing' && metrics.isOffTrack
      ? 'border-orange-400 ring-4 ring-orange-200/80'
      : phase === 'completed'
        ? 'border-emerald-400 ring-4 ring-emerald-200'
        : 'border-white shadow-xl';

  return (
    <div
      className={`relative rounded-3xl overflow-hidden border-4 transition-all duration-150 select-none ${borderGlowClass}`}
      style={{
        background: `linear-gradient(155deg, ${stage.theme.skyFrom}, ${stage.theme.skyTo})`,
      }}
    >
      {/* Status Banner Pill inside top of arena */}
      <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-10">
        {phase === 'idle' && (
          <div className="bg-white/95 backdrop-blur-sm text-slate-800 px-4 py-1.5 rounded-full shadow-md border-2 border-emerald-300 text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap animate-bounce">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            <span>Encoste o mouse no círculo verde ({stage.mascotEmoji}) para começar!</span>
          </div>
        )}
        {phase === 'playing' && metrics.isOffTrack && (
          <div className="bg-orange-500 text-white px-4 py-1.5 rounded-full shadow-md text-xs sm:text-sm font-extrabold whitespace-nowrap">
            Opa! Volte devagarinho para dentro da trilha!
          </div>
        )}
        {phase === 'playing' && !metrics.isOffTrack && (
          <div className="bg-white/90 backdrop-blur-sm text-emerald-700 px-4 py-1 rounded-full shadow-sm border border-emerald-200 text-xs font-extrabold whitespace-nowrap">
            Muito bem! Continue seguindo até {stage.goalEmoji}
          </div>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${ARENA_WIDTH} ${ARENA_HEIGHT}`}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        className={`w-full h-auto block touch-none ${
          phase === 'playing' ? 'cursor-none' : 'cursor-pointer'
        }`}
        role="application"
        aria-label={`Arena da fase ${stage.id}: ${stage.title}`}
      >
        <defs>
          <pattern
            id={`dots-${stage.id}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="14"
              cy="14"
              r="1.6"
              fill={stage.theme.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.06)'}
            />
          </pattern>
        </defs>

        {/* Subtle background texture */}
        <rect width={ARENA_WIDTH} height={ARENA_HEIGHT} fill={`url(#dots-${stage.id})`} />

        {/* Ambient Theme Decorations */}
        <TrackDecorations decorations={stage.decorations} />

        {/* Track Shadow */}
        <path
          d={fullPathD}
          fill="none"
          stroke="rgba(15, 23, 42, 0.12)"
          strokeWidth={stage.trackWidth + 14}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(0, 5)"
        />

        {/* Outer Track Wall */}
        <path
          d={fullPathD}
          fill="none"
          stroke={phase === 'playing' && metrics.isOffTrack ? '#fb923c' : stage.theme.trackOuter}
          strokeWidth={stage.trackWidth + 12}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Track Corridor Fill */}
        <path
          d={fullPathD}
          fill="none"
          stroke={stage.theme.trackFill}
          strokeWidth={stage.trackWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Animated Center Guide Dashes */}
        <path
          d={fullPathD}
          fill="none"
          stroke={stage.theme.isDark ? 'rgba(255,255,255,0.35)' : 'rgba(100,116,139,0.35)'}
          strokeWidth={4}
          strokeDasharray="10 14"
          strokeLinecap="round"
          className="animate-dash-flow"
        />

        {/* Illuminated Completed Path */}
        {completedPathD && (
          <path
            d={completedPathD}
            fill="none"
            stroke={stage.theme.progressStroke}
            strokeWidth={Math.max(12, stage.trackWidth * 0.42)}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.75}
          />
        )}

        {/* Child's Live Cursor Trace */}
        {userTrailD && phase !== 'idle' && (
          <path
            d={userTrailD}
            fill="none"
            stroke={stage.theme.isDark ? '#fde047' : '#4f46e5'}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.7}
          />
        )}

        {/* Checkpoints */}
        {stage.checkpointFractions.map((frac, idx) => {
          const pt = getPointAtFraction(stage.points, frac);
          const reached = metrics.progress >= frac;
          return (
            <g key={frac} transform={`translate(${pt.x}, ${pt.y})`} className="pointer-events-none">
              <circle
                r={reached ? 15 : 11}
                fill={reached ? '#fbbf24' : '#ffffff'}
                stroke={reached ? '#ffffff' : stage.theme.accentHex}
                strokeWidth={3}
              />
              <text
                x={0}
                y={1}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={reached ? 15 : 11}
              >
                {reached ? '⭐' : idx + 1}
              </text>
            </g>
          );
        })}

        {/* Start Marker */}
        <g transform={`translate(${startPoint.x}, ${startPoint.y})`}>
          {phase === 'idle' && (
            <circle
              r={Math.max(30, stage.trackWidth * 0.56)}
              fill="rgba(34, 197, 94, 0.35)"
              className="animate-pulse-ring"
              style={{ transformOrigin: '0px 0px' }}
            />
          )}
          <circle
            r={28}
            fill="#22c55e"
            stroke="#ffffff"
            strokeWidth={5}
            filter="drop-shadow(0 4px 6px rgba(22,163,74,0.35))"
          />
          <text x={0} y={1} textAnchor="middle" dominantBaseline="central" fontSize={26}>
            {phase === 'idle' ? stage.mascotEmoji : '🚩'}
          </text>
          {phase === 'idle' && (
            <text
              x={0}
              y={46}
              textAnchor="middle"
              fontSize={12}
              fontWeight={800}
              fill={stage.theme.isDark ? '#dcfce7' : '#15803d'}
            >
              INÍCIO
            </text>
          )}
        </g>

        {/* Goal Marker */}
        <g transform={`translate(${goalPoint.x}, ${goalPoint.y})`}>
          <circle
            r={phase === 'playing' && metrics.progress > 0.75 ? 36 : 28}
            fill="rgba(251, 191, 36, 0.3)"
            className={phase === 'playing' && metrics.progress > 0.75 ? 'animate-pulse-ring' : ''}
            style={{ transformOrigin: '0px 0px' }}
          />
          <circle
            r={28}
            fill="#f59e0b"
            stroke="#ffffff"
            strokeWidth={5}
            filter="drop-shadow(0 4px 6px rgba(217,119,6,0.35))"
          />
          <text x={0} y={1} textAnchor="middle" dominantBaseline="central" fontSize={27}>
            {stage.goalEmoji}
          </text>
          <text
            x={0}
            y={46}
            textAnchor="middle"
            fontSize={12}
            fontWeight={800}
            fill={stage.theme.isDark ? '#fef08a' : '#b45309'}
          >
            CHEGADA
          </text>
        </g>

        {/* Stage 1 Animated Demo Pointer while Idle */}
        {stage.isTutorial && phase === 'idle' && (
          <g
            transform={`translate(${demoPoint.x}, ${demoPoint.y + 8})`}
            opacity={0.9}
            className="pointer-events-none"
          >
            <circle r={18} fill="rgba(16, 185, 129, 0.2)" />
            <text x={4} y={6} textAnchor="middle" dominantBaseline="central" fontSize={28}>
              👆
            </text>
          </g>
        )}

        {/* Active Mascot Tracking Cursor */}
        {phase === 'playing' && cursorPoint && (
          <CursorMascot
            position={cursorPoint}
            anchorPoint={anchorPoint}
            emoji={stage.mascotEmoji}
            isOffTrack={metrics.isOffTrack}
            isPlaying={phase === 'playing'}
          />
        )}
      </svg>
    </div>
  );
}
