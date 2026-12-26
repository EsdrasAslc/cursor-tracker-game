import type { Point } from '../types/game';

export const ARENA_WIDTH = 800;
export const ARENA_HEIGHT = 480;

export function distanceBetween(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * Computes total polyline length.
 */
export function getPathLength(points: Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += distanceBetween(points[i - 1], points[i]);
  }
  return total;
}

/**
 * Resamples an arbitrary polyline into uniformly spaced points every `step` pixels.
 * Uniform sampling ensures consistent progress tracking and smooth SVG curves.
 */
export function resamplePath(rawPoints: Point[], step = 5): Point[] {
  if (rawPoints.length < 2) return rawPoints;

  const result: Point[] = [rawPoints[0]];
  let carry = 0;

  for (let i = 1; i < rawPoints.length; i++) {
    const prev = rawPoints[i - 1];
    const curr = rawPoints[i];
    const segLen = distanceBetween(prev, curr);
    if (segLen < 0.001) continue;

    let dist = step - carry;
    while (dist <= segLen) {
      const t = dist / segLen;
      result.push({
        x: prev.x + (curr.x - prev.x) * t,
        y: prev.y + (curr.y - prev.y) * t,
      });
      dist += step;
    }
    carry = segLen - (dist - step);
  }

  const lastRaw = rawPoints[rawPoints.length - 1];
  const lastAdded = result[result.length - 1];
  if (distanceBetween(lastRaw, lastAdded) > 1) {
    result.push(lastRaw);
  }
  return result;
}

/**
 * Builds a polyline with nicely rounded corners at interior vertices.
 */
export function buildRoundedPolyline(vertices: Point[], cornerRadius = 24): Point[] {
  if (vertices.length < 3) return resamplePath(vertices);

  const raw: Point[] = [vertices[0]];

  for (let i = 1; i < vertices.length - 1; i++) {
    const prev = vertices[i - 1];
    const curr = vertices[i];
    const next = vertices[i + 1];

    const d1 = distanceBetween(prev, curr);
    const d2 = distanceBetween(curr, next);
    const r = Math.min(cornerRadius, d1 * 0.4, d2 * 0.4);

    const startCorner: Point = {
      x: curr.x + ((prev.x - curr.x) / d1) * r,
      y: curr.y + ((prev.y - curr.y) / d1) * r,
    };
    const endCorner: Point = {
      x: curr.x + ((next.x - curr.x) / d2) * r,
      y: curr.y + ((next.y - curr.y) / d2) * r,
    };

    raw.push(startCorner);
    const arcSteps = 10;
    for (let s = 1; s < arcSteps; s++) {
      const t = s / arcSteps;
      const omt = 1 - t;
      // Quadratic Bezier corner rounding
      raw.push({
        x: omt * omt * startCorner.x + 2 * omt * t * curr.x + t * t * endCorner.x,
        y: omt * omt * startCorner.y + 2 * omt * t * curr.y + t * t * endCorner.y,
      });
    }
    raw.push(endCorner);
  }

  raw.push(vertices[vertices.length - 1]);
  return resamplePath(raw, 5);
}

/**
 * Generates points along a smooth quadratic Bezier curve.
 */
export function sampleQuadraticBezier(p0: Point, p1: Point, p2: Point, segments = 48): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const omt = 1 - t;
    pts.push({
      x: omt * omt * p0.x + 2 * omt * t * p1.x + t * t * p2.x,
      y: omt * omt * p0.y + 2 * omt * t * p1.y + t * t * p2.y,
    });
  }
  return pts;
}

/**
 * Converts a point array into an SVG path `d` attribute string.
 */
export function pointsToSvgPath(points: Point[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}`;
  }
  return d;
}

/**
 * Gets a point at a normalized fraction [0..1] along resampled points.
 */
export function getPointAtFraction(points: Point[], fraction: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  const clamped = Math.max(0, Math.min(1, fraction));
  const idx = Math.round(clamped * (points.length - 1));
  return points[idx];
}

export interface TrackProjection {
  nextIndex: number;
  distance: number;
  nearestPoint: Point;
  onTrack: boolean;
}

/**
 * Projects the cursor onto the path using a sequential lookahead window.
 * This guarantees children follow loops, spirals, and figure-8 intersections
 * in the intended order without jumping across walls or crossing shortcuts.
 */
export function projectCursorOntoTrack(
  cursor: Point,
  points: Point[],
  currentIndex: number,
  trackWidth: number
): TrackProjection {
  const halfWidth = trackWidth / 2;
  const maxIndex = points.length - 1;

  // Allow slight look-back for re-entering and generous forward lookahead (~110px = 22 samples)
  const searchStart = Math.max(0, currentIndex - 6);
  const searchEnd = Math.min(maxIndex, currentIndex + 24);

  let bestIndex = currentIndex;
  let bestDist = Infinity;

  for (let i = searchStart; i <= searchEnd; i++) {
    const d = distanceBetween(cursor, points[i]);
    if (d < bestDist) {
      bestDist = d;
      bestIndex = i;
    }
  }

  const onTrack = bestDist <= halfWidth;
  // Only advance progress when the cursor is inside (or right on) the track corridor
  const nextIndex = onTrack && bestIndex > currentIndex ? bestIndex : currentIndex;

  return {
    nextIndex,
    distance: bestDist,
    nearestPoint: points[bestIndex],
    onTrack,
  };
}
