import type { AttemptRecord, TraceSample } from '../types/game';
import { distanceBetween } from './pathMath';

/**
 * Computes tracing accuracy (0..100) from recorded pointer samples.
 * Rewards staying inside the track and hugging the center line closely.
 */
export function calculateAccuracy(samples: TraceSample[], trackWidth: number): number {
  if (samples.length === 0) return 100;
  const halfWidth = Math.max(1, trackWidth / 2);

  let totalQuality = 0;
  for (const sample of samples) {
    if (sample.onTrack) {
      // Center line = 1.0, track edge = 0.72 (generous for kids while still rewarding precision)
      const normalized = Math.min(1, sample.distanceFromCenter / halfWidth);
      totalQuality += 1 - normalized * 0.28;
    } else {
      // Gently penalize off-track drift proportionally to distance outside corridor
      const overflow = (sample.distanceFromCenter - halfWidth) / halfWidth;
      totalQuality += Math.max(0, 0.35 - overflow * 0.35);
    }
  }

  return Math.round(Math.max(0, Math.min(100, (totalQuality / samples.length) * 100)));
}

/**
 * Computes cursor smoothness / motor stability (0..100).
 * Measures directional consistency across consecutive movement vectors.
 */
export function calculateSmoothness(samples: TraceSample[]): number {
  // Filter to meaningful movement steps (>= 4px apart) to ignore sensor micro-noise
  const moved: TraceSample[] = [];
  for (const s of samples) {
    if (moved.length === 0 || distanceBetween(moved[moved.length - 1], s) >= 4) {
      moved.push(s);
    }
  }

  if (moved.length < 3) return 100;

  let alignmentSum = 0;
  let pairs = 0;

  for (let i = 2; i < moved.length; i++) {
    const v1x = moved[i - 1].x - moved[i - 2].x;
    const v1y = moved[i - 1].y - moved[i - 2].y;
    const v2x = moved[i].x - moved[i - 1].x;
    const v2y = moved[i].y - moved[i - 1].y;

    const m1 = Math.hypot(v1x, v1y);
    const m2 = Math.hypot(v2x, v2y);
    if (m1 < 0.001 || m2 < 0.001) continue;

    const cosTheta = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
    // Map cosine [-1..1] to smoothness score [0..1]
    alignmentSum += (cosTheta + 1) / 2;
    pairs++;
  }

  if (pairs === 0) return 100;
  const raw = (alignmentSum / pairs) * 100;
  // Slightly normalize so realistic smooth human tracing scores 85–100%
  return Math.round(Math.max(0, Math.min(100, raw * 1.05)));
}

/**
 * Computes overall composite score (0..100) and star rating (1..3).
 */
export function evaluateAttempt(
  accuracy: number,
  smoothness: number,
  offTrackCount: number
): { score: number; stars: 1 | 2 | 3; feedbackTitle: string; feedbackMessage: string } {
  const offTrackPenalty = Math.min(25, offTrackCount * 3);
  const score = Math.round(
    Math.max(10, Math.min(100, accuracy * 0.65 + smoothness * 0.35 - offTrackPenalty * 0.5))
  );

  let stars: 1 | 2 | 3 = 1;
  let feedbackTitle = 'Muito bem! Você chegou!';
  let feedbackMessage =
    'Que legal! Continue praticando devagarzinho dentro da trilha para ganhar ainda mais estrelas.';

  if (score >= 82 && offTrackCount <= 2) {
    stars = 3;
    feedbackTitle = 'Traçado Incrível! 3 Estrelas!';
    feedbackMessage = 'Uau! Suas mãos estão super firmes no mouse. Você mandou muito bem!';
  } else if (score >= 62 && offTrackCount <= 6) {
    stars = 2;
    feedbackTitle = 'Ótimo Trabalho! 2 Estrelas!';
    feedbackMessage = 'Você está evoluindo muito rápido! Que tal tentar ficar ainda mais pertinho do centro?';
  }

  return { score, stars, feedbackTitle, feedbackMessage };
}

export interface AttemptDelta {
  accuracyDelta: number;
  smoothnessDelta: number;
  durationDeltaMs: number;
  offTrackDelta: number;
  hasPrevious: boolean;
}

/**
 * Compares an attempt against the child's immediately previous attempt on the same stage.
 */
export function computeAttemptDelta(
  current: AttemptRecord,
  allAttempts: AttemptRecord[]
): AttemptDelta {
  const previousSameStage = allAttempts
    .filter(
      (a) =>
        a.childId === current.childId &&
        a.stageId === current.stageId &&
        a.mode === current.mode &&
        a.id !== current.id &&
        new Date(a.timestamp).getTime() <= new Date(current.timestamp).getTime()
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

  if (!previousSameStage) {
    return {
      accuracyDelta: 0,
      smoothnessDelta: 0,
      durationDeltaMs: 0,
      offTrackDelta: 0,
      hasPrevious: false,
    };
  }

  return {
    accuracyDelta: current.accuracy - previousSameStage.accuracy,
    smoothnessDelta: current.smoothness - previousSameStage.smoothness,
    durationDeltaMs: current.durationMs - previousSameStage.durationMs,
    offTrackDelta: current.offTrackCount - previousSameStage.offTrackCount,
    hasPrevious: true,
  };
}

export function formatDuration(ms: number): string {
  const seconds = ms / 1000;
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  }
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  return `${mins}m ${rem}s`;
}
