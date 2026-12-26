import { useCallback, useEffect, useRef, useState } from 'react';
import type {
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

export function useCursorTracker({ stage, onComplete }: UseCursorTrackerOptions) {
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [cursorPoint, setCursorPoint] = useState<Point | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [metrics, setMetrics] = useState<LiveGameMetrics>(INITIAL_METRICS);
  const [userTrail, setUserTrail] = useState<Point[]>([]);

  // Refs for crisp real-time calculations without stale closures
  const phaseRef = useRef<GamePhase>('idle');
  const startTimeRef = useRef<number>(0);
  const currentIndexRef = useRef<number>(0);
  const samplesRef = useRef<TraceSample[]>([]);
  const offTrackCountRef = useRef<number>(0);
  const wasOffTrackRef = useRef<boolean>(false);
  const lastOffTrackTimeRef = useRef<number>(0);
  const checkpointsReachedRef = useRef<number>(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const reset = useCallback(() => {
    phaseRef.current = 'idle';
    startTimeRef.current = 0;
    currentIndexRef.current = 0;
    samplesRef.current = [];
    offTrackCountRef.current = 0;
    wasOffTrackRef.current = false;
    lastOffTrackTimeRef.current = 0;
    checkpointsReachedRef.current = 0;
    setPhase('idle');
    setCurrentIndex(0);
    setMetrics(INITIAL_METRICS);
    setUserTrail([]);
  }, []);

  // Reset whenever stage changes
  useEffect(() => {
    reset();
  }, [stage.id, reset]);

  // Live timer ticker during playing phase
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      if (phaseRef.current === 'playing' && startTimeRef.current > 0) {
        const elapsedMs = performance.now() - startTimeRef.current;
        setMetrics((prev) => ({ ...prev, elapsedMs }));
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [phase]);

  const handlePointerPosition = useCallback(
    (point: Point) => {
      setCursorPoint(point);

      const startPoint = stage.points[0];
      const goalPoint = stage.points[stage.points.length - 1];
      const startRadius = Math.max(36, stage.trackWidth * 0.65);

      if (phaseRef.current === 'idle') {
        if (distanceBetween(point, startPoint) <= startRadius) {
          phaseRef.current = 'playing';
          startTimeRef.current = performance.now();
          currentIndexRef.current = 0;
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
          setUserTrail([point]);
          soundEngine.playStart();
        }
        return;
      }

      if (phaseRef.current !== 'playing') return;

      const now = performance.now();
      const projection = projectCursorOntoTrack(
        point,
        stage.points,
        currentIndexRef.current,
        stage.trackWidth
      );

      // Record sample
      samplesRef.current.push({
        x: point.x,
        y: point.y,
        t: now,
        onTrack: projection.onTrack,
        distanceFromCenter: projection.distance,
      });

      // Downsampled visual trail so rendering stays silky smooth
      setUserTrail((prev) => {
        const last = prev[prev.length - 1];
        if (!last || distanceBetween(last, point) >= 7) {
          return prev.length > 350 ? [...prev.slice(-349), point] : [...prev, point];
        }
        return prev;
      });

      // Detect off-track transition with a 600ms grace cooldown so kids aren't double-penalized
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

      // Check checkpoints
      const reachedCheckpoints = stage.checkpointFractions.filter((f) => progress >= f).length;
      if (reachedCheckpoints > checkpointsReachedRef.current) {
        checkpointsReachedRef.current = reachedCheckpoints;
        soundEngine.playCheckpoint(reachedCheckpoints);
      }

      const elapsedMs = now - startTimeRef.current;
      const accuracy = calculateAccuracy(samplesRef.current, stage.trackWidth);
      const smoothness = calculateSmoothness(samplesRef.current);

      // Check finish condition: progress near 100% OR touched goal after passing 90%
      const touchedGoal =
        progress >= 0.9 &&
        distanceBetween(point, goalPoint) <= Math.max(32, stage.trackWidth * 0.65);

      if (progress >= 0.985 || touchedGoal) {
        phaseRef.current = 'completed';
        currentIndexRef.current = maxIdx;
        setCurrentIndex(maxIdx);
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

  return {
    phase,
    cursorPoint,
    currentIndex,
    metrics,
    userTrail,
    handlePointerPosition,
    reset,
  };
}
