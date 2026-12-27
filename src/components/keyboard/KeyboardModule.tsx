import { useCallback, useMemo, useState } from 'react';
import type { ChildProfile } from '../../types/game';
import type { KeyboardAttemptRecord } from '../../types/keyboard';
import { KEYBOARD_LESSONS } from '../../data/keyboardLessons';
import {
  loadKeyboardAttempts,
  saveKeyboardAttempts,
} from '../../services/keyboardStorage';
import { KeyboardLessonGrid } from './KeyboardLessonGrid';
import { KeyboardPracticeArena } from './KeyboardPracticeArena';
import { LetterRainGame } from './LetterRainGame';
import { WordTrainGame } from './WordTrainGame';

interface KeyboardModuleProps {
  activeChild: ChildProfile | null;
  onOpenChildSelector: () => void;
  /** Optional externally managed keyboard attempts (e.g. shared with StatsDashboard) */
  attempts?: KeyboardAttemptRecord[];
  onRecordAttempt?: (record: KeyboardAttemptRecord) => void;
}

export function KeyboardModule({
  activeChild,
  onOpenChildSelector,
  attempts: externalAttempts,
  onRecordAttempt: externalOnRecordAttempt,
}: KeyboardModuleProps) {
  const [internalAttempts, setInternalAttempts] = useState<KeyboardAttemptRecord[]>(() =>
    loadKeyboardAttempts()
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [activeMinigame, setActiveMinigame] = useState<'rain' | 'train' | null>(null);

  const attempts = externalAttempts ?? internalAttempts;
  const activeChildId = activeChild?.id ?? 'guest';

  const handleRecordAttempt = useCallback(
    (record: KeyboardAttemptRecord) => {
      if (externalOnRecordAttempt) {
        externalOnRecordAttempt(record);
      } else {
        setInternalAttempts((prev) => {
          const next = [...prev, record];
          saveKeyboardAttempts(next);
          return next;
        });
      }
    },
    [externalOnRecordAttempt]
  );

  const getBestAttempt = useCallback(
    (lessonId: string): KeyboardAttemptRecord | null => {
      const matching = attempts.filter(
        (a) => a.childId === activeChildId && a.lessonId === lessonId
      );
      if (matching.length === 0) return null;
      return matching.reduce((best, cur) => {
        if (cur.stars !== best.stars) return cur.stars > best.stars ? cur : best;
        return cur.accuracy > best.accuracy ? cur : best;
      });
    },
    [activeChildId, attempts]
  );

  const getAttemptsCount = useCallback(
    (lessonId: string): number =>
      attempts.filter((a) => a.childId === activeChildId && a.lessonId === lessonId).length,
    [activeChildId, attempts]
  );

  const selectedLessonIndex = useMemo(
    () => KEYBOARD_LESSONS.findIndex((l) => l.id === selectedLessonId),
    [selectedLessonId]
  );

  const selectedLesson =
    selectedLessonIndex >= 0 ? KEYBOARD_LESSONS[selectedLessonIndex] : null;

  if (activeMinigame === 'rain') {
    return (
      <LetterRainGame
        activeChild={activeChild}
        onRecordAttempt={handleRecordAttempt}
        onBack={() => setActiveMinigame(null)}
      />
    );
  }

  if (activeMinigame === 'train') {
    return (
      <WordTrainGame
        activeChild={activeChild}
        onRecordAttempt={handleRecordAttempt}
        onBack={() => setActiveMinigame(null)}
      />
    );
  }

  if (selectedLesson) {
    const hasNextLesson = selectedLessonIndex < KEYBOARD_LESSONS.length - 1;
    return (
      <KeyboardPracticeArena
        lesson={selectedLesson}
        hasNextLesson={hasNextLesson}
        activeChild={activeChild}
        onRecordAttempt={handleRecordAttempt}
        onBackToLessons={() => setSelectedLessonId(null)}
        onNextLesson={() => {
          if (hasNextLesson) {
            setSelectedLessonId(KEYBOARD_LESSONS[selectedLessonIndex + 1].id);
          } else {
            setSelectedLessonId(null);
          }
        }}
      />
    );
  }

  return (
    <KeyboardLessonGrid
      lessons={KEYBOARD_LESSONS}
      activeChild={activeChild}
      getBestAttempt={getBestAttempt}
      getAttemptsCount={getAttemptsCount}
      onSelectLesson={(lessonId) => {
        if (!activeChild) {
          onOpenChildSelector();
        }
        setActiveMinigame(null);
        setSelectedLessonId(lessonId);
      }}
      onSelectMinigame={(minigameId) => {
        if (!activeChild) {
          onOpenChildSelector();
        }
        setSelectedLessonId(null);
        setActiveMinigame(minigameId);
      }}
      onOpenChildSelector={onOpenChildSelector}
    />
  );
}
