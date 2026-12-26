import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  GameMode,
  GamePhase,
  LiveGameMetrics,
  Point,
  StageDefinition,
  TraceSample,
} from '../types/game';
import { distanceBetween, projectCursorOntoTrack } from '../engine/pathMath';
import {
  calculateAccuracy,
  calculateSmoothness,
  evaluateAttempt,
} from '../engine/metricsCalculator';
import { soundEngine } from '../engine/soundEffects';

export interface CompletedRunResult {
  durationMs: number;
  accuracy: number;
  smoothness: number;
  score: number;
  offTrackCount: number;
  stars: 1 | 2 | 3;
  feedbackTitle: string;
  feedbackMessage: string;
}

interface UseCursorTrackerOptions {
  stage: StageDefinition;
  mode: GameMode;
  onComplete: (result: CompletedRunResult) => void;
}

const INITIAL_METRICS: LiveGameMetrics = {
  progress: 0,
  elapsedMs: 0,
  accuracy: 100,
  smoothness: 100,
  offTrackCount: 0,
  isOffTrack: false,
  checkpointsReached: 0,
};

export function useCursorTracker({ stage, mode, onComplete }: UseCursorTrackerOptions) {
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [isDragging, setIsDragging] = useState(false);
  const [mascotPoint, setMascotPoint] = useState<Point>(stage.points[0]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [metrics, setMetrics] = useState<LiveGameMetrics>(INITIAL_METRICS);
  const [userTrail, setUserTrail] = useState<Point[]>([]);

  // Refs for crisp real-time calculations without stale closures
  const phaseRef = useRef<GamePhase>('idle');
  const isDraggingRef = useRef<boolean>(false);
  const startTimeRef = useRef<number>(0);
  const currentIndexRef = useRef<number>(0);
  const mascotPointRef = useRef<Point>(stage.points[0]);
  const samplesRef = useRef<TraceSample[]>([]);
  const offTrackCountRef = useRef<number>(0);
  const wasOffTrackRef = useRef<boolean>(false);
  const lastOffTrackTimeRef = useRef<number>(0);
  const checkpointsReachedRef = useRef<number>(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const reset = useCallback(() => {
    const startPt = stage.points[0];
    phaseRef.current = 'idle';
    isDraggingRef.current = false;
    startTimeRef.current = 0;
    currentIndexRef.current = 0;
    mascotPointRef.current = startPt;
    samplesRef.current = [];
    offTrackCountRef.current = 0;
    wasOffTrackRef.current = false;
    lastOffTrackTimeRef.current = 0;
    checkpointsReachedRef.current = 0;
    setPhase('idle');
    setIsDragging(false);
    setMascotPoint(startPt);
    setCurrentIndex(0);
    setMetrics(INITIAL_METRICS);
    setUserTrail([]);
  }, [stage.points]);

  // Reset whenever stage or game mode changes
  useEffect(() => {
    reset();
  }, [stage.id, mode, reset]);

  const startRun = useCallback(
    (point: Point, asDrag: boolean) => {
      const startPoint = stage.points[0];
      phaseRef.current = 'playing';
      isDraggingRef.current = asDrag;
      startTimeRef.current = performance.now();
      currentIndexRef.current = 0;
      mascotPointRef.current = point;
      samplesRef.current = [
        {
          x: point.x,
          y: point.y,
          t: startTimeRef.current,
          onTrack: true,
          distanceFromCenter: distanceBetween(point, startPoint),
        },
      ];
      setPhase('playing');
      setIsDragging(asDrag);
      setMascotPoint(point);
      setUserTrail([point]);
      soundEngine.playStart();
    },
    [stage.points]
  );

  const processTrackingPoint = useCallback(
    (point: Point) => {
      mascotPointRef.current = point;
      setMascotPoint(point);

      const now = performance.now();
      const goalPoint = stage.points[stage.points.length - 1];
      const projection = projectCursorOntoTrack(
        point,
        stage.points,
        currentIndexRef.current,
        stage.trackWidth
      );

      samplesRef.current.push({
        x: point.x,
        y: point.y,
        t: now,
        onTrack: projection.onTrack,
        distanceFromCenter: projection.distance,
      });

      setUserTrail((prev) => {
        const last = prev[prev.length - 1];
        if (!last || distanceBetween(last, point) >= 7) {
          return prev.length > 350 ? [...prev.slice(-349), point] : [...prev, point];
        }
        return prev;
      });

      if (!projection.onTrack && !wasOffTrackRef.current && now - lastOffTrackTimeRef.current > 600) {
        offTrackCountRef.current += 1;
        lastOffTrackTimeRef.current = now;
        soundEngine.playOffTrack();
      }
      wasOffTrackRef.current = !projection.onTrack;

      if (projection.nextIndex > currentIndexRef.current) {
        currentIndexRef.current = projection.nextIndex;
        setCurrentIndex(projection.nextIndex);
      }

      const maxIdx = Math.max(1, stage.points.length - 1);
      const progress = currentIndexRef.current / maxIdx;

      const reachedCheckpoints = stage.checkpointFractions.filter((f) => progress >= f).length;
      if (reachedCheckpoints > checkpointsReachedRef.current) {
        checkpointsReachedRef.current = reachedCheckpoints;
        soundEngine.playCheckpoint(reachedCheckpoints);
      }

      const elapsedMs = now - startTimeRef.current;
      const accuracy = calculateAccuracy(samplesRef.current, stage.trackWidth);
      const smoothness = calculateSmoothness(samplesRef.current);

      const touchedGoal =
        progress >= 0.9 &&
        distanceBetween(point, goalPoint) <= Math.max(36, stage.trackWidth * 0.68);

      if (progress >= 0.985 || touchedGoal) {
        phaseRef.current = 'completed';
        isDraggingRef.current = false;
        currentIndexRef.current = maxIdx;
        mascotPointRef.current = goalPoint;
        setCurrentIndex(maxIdx);
        setMascotPoint(goalPoint);
        setIsDragging(false);
        setPhase('completed');
        soundEngine.playVictory();

        const evaluation = evaluateAttempt(accuracy, smoothness, offTrackCountRef.current);

        setMetrics({
          progress: 1,
          elapsedMs,
          accuracy,
          smoothness,
          offTrackCount: offTrackCountRef.current,
          isOffTrack: false,
          checkpointsReached: stage.checkpointFractions.length,
        });

        onCompleteRef.current({
          durationMs: Math.round(elapsedMs),
          accuracy,
          smoothness,
          offTrackCount: offTrackCountRef.current,
          ...evaluation,
        });
        return;
      }

      setMetrics({
        progress,
        elapsedMs,
        accuracy,
        smoothness,
        offTrackCount: offTrackCountRef.current,
        isOffTrack: !projection.onTrack,
        checkpointsReached: reachedCheckpoints,
      });
    },
    [stage]
  );

  /**
   * Pointer down:
   * - In 'drag' mode: grabs the mascot at Start (idle) or re-grabs at current anchor (playing).
   * - In 'trace' mode: also allows starting by tapping Start (helpful on touchscreens).
   */
  const handlePointerDown = useCallback(
    (point: Point): boolean => {
      if (phaseRef.current === 'completed') return false;
      const grabRadius = Math.max(42, stage.trackWidth * 0.72);

      if (mode === 'trace') {
        if (phaseRef.current === 'idle' && distanceBetween(point, stage.points[0]) <= grabRadius) {
          startRun(point, false);
        }
        return false;
      }

      // 'drag' mode
      if (phaseRef.current === 'idle') {
        if (distanceBetween(point, stage.points[0]) <= grabRadius) {
          startRun(point, true);
          return true;
        }
        return false;
      }

      if (phaseRef.current === 'playing' && !isDraggingRef.current) {
        const anchor = stage.points[Math.min(currentIndexRef.current, stage.points.length - 1)];
        const nearMascot = distanceBetween(point, mascotPointRef.current) <= grabRadius;
        const nearAnchor = distanceBetween(point, anchor) <= grabRadius;
        if (nearMascot || nearAnchor) {
          isDraggingRef.current = true;
          mascotPointRef.current = point;
          setIsDragging(true);
          setMascotPoint(point);
          soundEngine.playStart();
          return true;
        }
      }

      return false;
    },
    [mode, stage.points, stage.trackWidth, startRun]
  );

  /**
   * Pointer up (used in 'drag' mode): gently pauses dragging and parks the mascot on the track.
   */
  const handlePointerUp = useCallback(() => {
    if (mode !== 'drag' || !isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    if (phaseRef.current === 'playing') {
      const anchor = stage.points[Math.min(currentIndexRef.current, stage.points.length - 1)];
      mascotPointRef.current = anchor;
      setMascotPoint(anchor);
      setMetrics((prev) => ({ ...prev, isOffTrack: false }));
    }
  }, [mode, stage.points]);

  /**
   * Pointer move:
   * - In 'trace' mode: starts automatically upon touching Start, then tracks continuously on hover.
   * - In 'drag' mode: tracks only while actively holding/dragging.
   */
  const handlePointerMove = useCallback(
    (point: Point) => {
      if (phaseRef.current === 'completed') return;

      if (mode === 'trace') {
        if (phaseRef.current === 'idle') {
          const startRadius = Math.max(36, stage.trackWidth * 0.65);
          if (distanceBetween(point, stage.points[0]) <= startRadius) {
            startRun(point, false);
          }
          return;
        }
        if (phaseRef.current === 'playing') {
          processTrackingPoint(point);
        }
        return;
      }

      // 'drag' mode
      if (phaseRef.current === 'playing' && isDraggingRef.current) {
        processTrackingPoint(point);
      }
    },
    [mode, stage.points, stage.trackWidth, startRun, processTrackingPoint]
  );

  return {
    phase,
    isDragging,
    mascotPoint,
    currentIndex,
    metrics,
    userTrail,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    reset,
  };
}
