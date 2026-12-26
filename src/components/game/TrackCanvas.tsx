import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import type {
  GameMode,
  GamePhase,
  LiveGameMetrics,
  Point,
  StageDefinition,
} from '../../types/game';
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
  mode: GameMode;
  phase: GamePhase;
  isDragging: boolean;
  currentIndex: number;
  mascotPoint: Point;
  userTrail: Point[];
  metrics: LiveGameMetrics;
  onPointerDown: (point: Point) => boolean;
  onPointerMove: (point: Point) => void;
  onPointerUp: () => void;
}

export function TrackCanvas({
  stage,
  mode,
  phase,
  isDragging,
  currentIndex,
  mascotPoint,
  userTrail,
  metrics,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: TrackCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [demoFraction, setDemoFraction] = useState(0);
  const isDragMode = mode === 'drag';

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

  const toLogicalPoint = (e: PointerEvent<SVGSVGElement>): Point | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    return {
      x: ((e.clientX - rect.left) / rect.width) * ARENA_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * ARENA_HEIGHT,
    };
  };

  const handleSvgPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    const pt = toLogicalPoint(e);
    if (!pt) return;
    const grabbed = onPointerDown(pt);
    if (grabbed && isDragMode) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
  };

  const handleSvgPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (isDragMode && !isDragging) return;
    const pt = toLogicalPoint(e);
    if (!pt) return;
    onPointerMove(pt);
  };

  const handleSvgPointerRelease = (e: PointerEvent<SVGSVGElement>) => {
    if (!isDragMode) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    onPointerUp();
  };

  const activeOffTrack =
    phase === 'playing' && metrics.isOffTrack && (!isDragMode || isDragging);

  const borderGlowClass = activeOffTrack
    ? 'border-orange-400 ring-4 ring-orange-200/80'
    : phase === 'completed'
      ? 'border-emerald-400 ring-4 ring-emerald-200'
      : isDragMode && isDragging
        ? 'border-emerald-300 ring-4 ring-emerald-100/80 shadow-xl'
        : 'border-white shadow-xl';

  const cursorClass = isDragMode
    ? isDragging
      ? 'cursor-grabbing'
      : 'cursor-grab'
    : phase === 'playing'
      ? 'cursor-none'
      : 'cursor-pointer';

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
            <span>
              {isDragMode
                ? `Clique e segure em ${stage.mascotEmoji} para arrastar pela trilha!`
                : `Encoste o mouse em ${stage.mascotEmoji} para começar o traçado!`}
            </span>
          </div>
        )}
        {isDragMode && phase === 'playing' && !isDragging && (
          <div className="bg-amber-400 text-amber-950 px-4 py-1.5 rounded-full shadow-md border-2 border-white text-xs sm:text-sm font-extrabold whitespace-nowrap animate-bounce">
            Segure em {stage.mascotEmoji} novamente para continuar arrastando!
          </div>
        )}
        {activeOffTrack && (
          <div className="bg-orange-500 text-white px-4 py-1.5 rounded-full shadow-md text-xs sm:text-sm font-extrabold whitespace-nowrap">
            Volte devagarinho para dentro da trilha!
          </div>
        )}
        {phase === 'playing' && !activeOffTrack && (!isDragMode || isDragging) && (
          <div className="bg-white/90 backdrop-blur-sm text-emerald-700 px-4 py-1 rounded-full shadow-sm border border-emerald-200 text-xs font-extrabold whitespace-nowrap">
            {isDragMode
              ? `Isso aí! Continue arrastando até ${stage.goalEmoji}`
              : `Muito bem! Continue seguindo até ${stage.goalEmoji}`}
          </div>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${ARENA_WIDTH} ${ARENA_HEIGHT}`}
        onPointerDown={handleSvgPointerDown}
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handleSvgPointerRelease}
        onPointerCancel={handleSvgPointerRelease}
        onLostPointerCapture={onPointerUp}
        className={`w-full h-auto block touch-none ${cursorClass}`}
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

        <rect width={ARENA_WIDTH} height={ARENA_HEIGHT} fill={`url(#dots-${stage.id})`} />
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
          stroke={activeOffTrack ? '#fb923c' : stage.theme.trackOuter}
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
              r={Math.max(32, stage.trackWidth * 0.58)}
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
              {isDragMode ? 'SEGURE AQUI' : 'INÍCIO'}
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

        {/* Stage 1 Animated Demo Hand while Idle */}
        {stage.isTutorial && phase === 'idle' && (
          <g
            transform={`translate(${demoPoint.x}, ${demoPoint.y + 10})`}
            opacity={0.92}
            className="pointer-events-none"
          >
            <circle r={18} fill="rgba(16, 185, 129, 0.22)" />
            <text x={4} y={6} textAnchor="middle" dominantBaseline="central" fontSize={28}>
              {isDragMode ? '✊' : '👆'}
            </text>
          </g>
        )}

        {/* Active Mascot */}
        {phase === 'playing' && (
          <CursorMascot
            mode={mode}
            position={mascotPoint}
            anchorPoint={anchorPoint}
            emoji={stage.mascotEmoji}
            isOffTrack={metrics.isOffTrack}
            isPlaying={phase === 'playing'}
            isDragging={isDragging}
            isDarkTheme={stage.theme.isDark}
          />
        )}
      </svg>
    </div>
  );
}
