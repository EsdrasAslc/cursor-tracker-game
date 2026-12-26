import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AttemptRecord,
  ChildProfile,
  StorageAdapter,
  StorageData,
} from '../types/game';
import { defaultStorageAdapter } from '../services/storageService';
import { STAGES } from '../data/stages';

export interface ChildStatsSummary {
  child: ChildProfile;
  totalAttempts: number;
  completedStagesCount: number;
  totalStars: number;
  maxPossibleStars: number;
  avgAccuracy: number;
  avgSmoothness: number;
  avgScore: number;
  avgDurationMs: number;
  totalOffTracks: number;
}

interface UseGameDataOptions {
  storageAdapter?: StorageAdapter;
  initialChild?: ChildProfile;
  onAttemptComplete?: (attempt: AttemptRecord, child: ChildProfile) => void;
  onChildChange?: (child: ChildProfile | null) => void;
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function useGameData({
  storageAdapter = defaultStorageAdapter,
  initialChild,
  onAttemptComplete,
  onChildChange,
}: UseGameDataOptions = {}) {
  const [data, setData] = useState<StorageData>(() => {
    const loaded = storageAdapter.load();
    if (initialChild) {
      const exists = loaded.children.some((c) => c.id === initialChild.id);
      return {
        children: exists ? loaded.children : [initialChild, ...loaded.children],
        attempts: loaded.attempts,
        activeChildId: initialChild.id,
      };
    }
    return loaded;
  });

  useEffect(() => {
    storageAdapter.save(data);
  }, [data, storageAdapter]);

  const activeChild = useMemo(
    () => data.children.find((c) => c.id === data.activeChildId) ?? null,
    [data.children, data.activeChildId]
  );

  const selectChild = useCallback(
    (childId: string) => {
      setData((prev) => {
        const found = prev.children.find((c) => c.id === childId) ?? null;
        onChildChange?.(found);
        return { ...prev, activeChildId: childId };
      });
    },
    [onChildChange]
  );

  const createChild = useCallback(
    (input: {
      name: string;
      classroom: string;
      avatarEmoji: string;
      avatarColor: string;
    }): ChildProfile => {
      const newChild: ChildProfile = {
        id: generateId('child'),
        name: input.name.trim(),
        classroom: input.classroom.trim() || 'Turma Geral',
        avatarEmoji: input.avatarEmoji,
        avatarColor: input.avatarColor,
        createdAt: new Date().toISOString(),
      };

      setData((prev) => ({
        ...prev,
        children: [newChild, ...prev.children],
        activeChildId: newChild.id,
      }));
      onChildChange?.(newChild);
      return newChild;
    },
    [onChildChange]
  );

  const deleteChild = useCallback(
    (childId: string) => {
      setData((prev) => {
        const remaining = prev.children.filter((c) => c.id !== childId);
        const nextActiveId =
          prev.activeChildId === childId ? (remaining[0]?.id ?? null) : prev.activeChildId;
        const nextChild = remaining.find((c) => c.id === nextActiveId) ?? null;
        onChildChange?.(nextChild);
        return {
          children: remaining,
          attempts: prev.attempts.filter((a) => a.childId !== childId),
          activeChildId: nextActiveId,
        };
      });
    },
    [onChildChange]
  );

  const recordAttempt = useCallback(
    (
      attemptInput: Omit<AttemptRecord, 'id' | 'timestamp'>
    ): AttemptRecord | null => {
      const attempt: AttemptRecord = {
        ...attemptInput,
        id: generateId('att'),
        timestamp: new Date().toISOString(),
      };

      setData((prev) => ({
        ...prev,
        attempts: [...prev.attempts, attempt],
      }));

      const child = data.children.find((c) => c.id === attempt.childId);
      if (child) {
        onAttemptComplete?.(attempt, child);
      }

      return attempt;
    },
    [data.children, onAttemptComplete]
  );

  const getBestAttemptForStage = useCallback(
    (childId: string | null, stageId: number): AttemptRecord | null => {
      if (!childId) return null;
      const stageAttempts = data.attempts.filter(
        (a) => a.childId === childId && a.stageId === stageId
      );
      if (stageAttempts.length === 0) return null;
      return stageAttempts.reduce((best, curr) => {
        if (curr.stars > best.stars) return curr;
        if (curr.stars === best.stars && curr.score > best.score) return curr;
        return best;
      });
    },
    [data.attempts]
  );

  const getAttemptsCountForStage = useCallback(
    (childId: string | null, stageId: number): number => {
      if (!childId) return 0;
      return data.attempts.filter((a) => a.childId === childId && a.stageId === stageId).length;
    },
    [data.attempts]
  );

  const childSummaries: ChildStatsSummary[] = useMemo(() => {
    return data.children.map((child) => {
      const childAttempts = data.attempts.filter((a) => a.childId === child.id);
      const totalAttempts = childAttempts.length;

      const bestByStage = new Map<number, AttemptRecord>();
      for (const att of childAttempts) {
        const existing = bestByStage.get(att.stageId);
        if (
          !existing ||
          att.stars > existing.stars ||
          (att.stars === existing.stars && att.score > existing.score)
        ) {
          bestByStage.set(att.stageId, att);
        }
      }

      let totalStars = 0;
      bestByStage.forEach((att) => {
        totalStars += att.stars;
      });

      const avgAccuracy =
        totalAttempts > 0
          ? Math.round(childAttempts.reduce((sum, a) => sum + a.accuracy, 0) / totalAttempts)
          : 0;
      const avgSmoothness =
        totalAttempts > 0
          ? Math.round(childAttempts.reduce((sum, a) => sum + a.smoothness, 0) / totalAttempts)
          : 0;
      const avgScore =
        totalAttempts > 0
          ? Math.round(childAttempts.reduce((sum, a) => sum + a.score, 0) / totalAttempts)
          : 0;
      const avgDurationMs =
        totalAttempts > 0
          ? Math.round(childAttempts.reduce((sum, a) => sum + a.durationMs, 0) / totalAttempts)
          : 0;
      const totalOffTracks = childAttempts.reduce((sum, a) => sum + a.offTrackCount, 0);

      return {
        child,
        totalAttempts,
        completedStagesCount: bestByStage.size,
        totalStars,
        maxPossibleStars: STAGES.length * 3,
        avgAccuracy,
        avgSmoothness,
        avgScore,
        avgDurationMs,
        totalOffTracks,
      };
    });
  }, [data.children, data.attempts]);

  const classrooms = useMemo(() => {
    const set = new Set<string>();
    data.children.forEach((c) => {
      if (c.classroom) set.add(c.classroom);
    });
    return Array.from(set).sort();
  }, [data.children]);

  return {
    childrenList: data.children,
    attempts: data.attempts,
    activeChild,
    childSummaries,
    classrooms,
    selectChild,
    createChild,
    deleteChild,
    recordAttempt,
    getBestAttemptForStage,
    getAttemptsCountForStage,
  };
}
