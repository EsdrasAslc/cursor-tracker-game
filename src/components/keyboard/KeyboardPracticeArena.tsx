import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Palette,
  RotateCcw,
  Timer,
  Target,
} from 'lucide-react';
import type { ChildProfile } from '../../types/game';
import type { KeyboardAttemptRecord, KeyboardLesson } from '../../types/keyboard';
import {
  FINGER_ZONE_META,
  QWERTY_KEY_MAP,
  ROW_NAMES,
  normalizeKeyboardKey,
} from '../../data/keyboardLessons';
import { computeKeyboardStars } from '../../services/keyboardStorage';
import { soundEngine } from '../../engine/soundEffects';
import { VirtualQwertyKeyboard } from './VirtualQwertyKeyboard';
import { ProgressBar } from '../ui/ProgressBar';
import { StarRating } from '../ui/StarRating';
import { Button } from '../ui/Button';
import { ConfettiBurst } from '../game/ConfettiBurst';

interface KeyboardPracticeArenaProps {
  lesson: KeyboardLesson;
  hasNextLesson: boolean;
  activeChild: ChildProfile | null;
  onRecordAttempt: (attempt: KeyboardAttemptRecord) => void;
  onBackToLessons: () => void;
  onNextLesson: () => void;
}

function formatSeconds(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function KeyboardPracticeArena({
  lesson,
  hasNextLesson,
  activeChild,
  onRecordAttempt,
  onBackToLessons,
  onNextLesson,
}: KeyboardPracticeArenaProps) {
  const [itemIndex, setItemIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [missedKeys, setMissedKeys] = useState<Record<string, number>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [completedAttempt, setCompletedAttempt] = useState<KeyboardAttemptRecord | null>(null);

  const [showTargetGuide, setShowTargetGuide] = useState(true);
  const [showFingerColors, setShowFingerColors] = useState(true);
  const [feedbackKey, setFeedbackKey] = useState<{ key: string; status: 'hit' | 'miss' } | null>(
    null
  );
  const [wrongMessage, setWrongMessage] = useState<string | null>(null);

  const feedbackTimerRef = useRef<number | null>(null);

  // Reset state whenever the lesson changes
  const resetLesson = useCallback(() => {
    setItemIndex(0);
    setCharIndex(0);
    setCorrectChars(0);
    setMistakes(0);
    setStreak(0);
    setMissedKeys({});
    setStartedAt(null);
    setElapsedMs(0);
    setCompletedAttempt(null);
    setFeedbackKey(null);
    setWrongMessage(null);
  }, []);

  useEffect(() => {
    resetLesson();
  }, [lesson.id, resetLesson]);

  // Live timer while playing
  useEffect(() => {
    if (!startedAt || completedAttempt) return;
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 250);
    return () => window.clearInterval(interval);
  }, [startedAt, completedAttempt]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const currentItem = lesson.items[itemIndex] ?? lesson.items[0];
  const targetChar = completedAttempt ? null : currentItem.text[charIndex] ?? null;

  const totalCharsInLesson = useMemo(
    () => lesson.items.reduce((sum, item) => sum + item.text.length, 0),
    [lesson.items]
  );

  const progressPct = useMemo(() => {
    if (totalCharsInLesson === 0) return 0;
    return Math.round((correctChars / totalCharsInLesson) * 100);
  }, [correctChars, totalCharsInLesson]);

  const liveAccuracy = useMemo(() => {
    const totalPresses = correctChars + mistakes;
    if (totalPresses === 0) return 100;
    return Math.round((correctChars / totalPresses) * 100);
  }, [correctChars, mistakes]);

  const targetKeyMeta = targetChar ? QWERTY_KEY_MAP[targetChar] : null;
  const targetFingerMeta = targetKeyMeta ? FINGER_ZONE_META[targetKeyMeta.finger] : null;

  const flashKeyFeedback = useCallback((key: string, status: 'hit' | 'miss') => {
    setFeedbackKey({ key, status });
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackKey(null);
    }, 260);
  }, []);

  const handleKeyInput = useCallback(
    (normalizedKey: string) => {
      if (completedAttempt || !targetChar) return;

      const now = Date.now();
      const effectiveStart = startedAt ?? now;
      if (!startedAt) {
        setStartedAt(now);
      }

      if (normalizedKey === targetChar) {
        const nextCorrect = correctChars + 1;
        const nextStreak = streak + 1;
        setCorrectChars(nextCorrect);
        setStreak(nextStreak);
        setWrongMessage(null);
        flashKeyFeedback(normalizedKey, 'hit');

        const isEndOfItem = charIndex + 1 >= currentItem.text.length;
        const isLastItem = itemIndex + 1 >= lesson.items.length;

        if (isEndOfItem && isLastItem) {
          const durationMs = Math.max(800, now - effectiveStart);
          const totalPresses = nextCorrect + mistakes;
          const accuracy = Math.round((nextCorrect / Math.max(1, totalPresses)) * 100);
          const charsPerMinute = Math.round((nextCorrect / durationMs) * 60000);
          const stars = computeKeyboardStars(accuracy);

          const record: KeyboardAttemptRecord = {
            id: `kb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            childId: activeChild?.id ?? 'guest',
            lessonId: lesson.id,
            timestamp: new Date().toISOString(),
            durationMs,
            correctChars: nextCorrect,
            mistakes,
            accuracy,
            charsPerMinute,
            stars,
            missedKeys,
          };

          setElapsedMs(durationMs);
          setCompletedAttempt(record);
          onRecordAttempt(record);
          soundEngine.playVictory();
        } else if (isEndOfItem) {
          setItemIndex((prev) => prev + 1);
          setCharIndex(0);
          soundEngine.playWordComplete();
        } else {
          setCharIndex((prev) => prev + 1);
          soundEngine.playKeyHit(nextStreak);
        }
      } else {
        setMistakes((prev) => prev + 1);
        setStreak(0);
        setMissedKeys((prev) => ({
          ...prev,
          [targetChar]: (prev[targetChar] ?? 0) + 1,
        }));
        flashKeyFeedback(normalizedKey, 'miss');
        soundEngine.playOffTrack();

        const pressedLabel = normalizedKey === ' ' ? 'ESPAÇO' : normalizedKey;
        const expectedLabel = targetChar === ' ' ? 'ESPAÇO' : targetChar;
        setWrongMessage(`Você apertou "${pressedLabel}". Procure a tecla "${expectedLabel}"!`);
      }
    },
    [
      activeChild?.id,
      charIndex,
      completedAttempt,
      correctChars,
      currentItem.text.length,
      flashKeyFeedback,
      itemIndex,
      lesson.id,
      lesson.items.length,
      missedKeys,
      mistakes,
      onRecordAttempt,
      startedAt,
      streak,
      targetChar,
    ]
  );

  // Listen to physical keyboard events
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (completedAttempt) return;

      // Avoid hijacking inputs if a modal is open
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const normalized = normalizeKeyboardKey(e.key);
      if (!normalized) return;

      e.preventDefault();
      handleKeyInput(normalized);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [completedAttempt, handleKeyInput]);

  const missedKeysList = useMemo(() => {
    if (!completedAttempt) return [];
    return Object.entries(completedAttempt.missedKeys)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [completedAttempt]);

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            icon={<ArrowLeft className="w-4 h-4" />}
            onClick={onBackToLessons}
          >
            Lições
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">{lesson.emoji}</span>
              <h2 className="font-display font-bold text-lg text-slate-800 leading-tight">
                {lesson.title}
              </h2>
            </div>
            <p className="text-xs font-bold text-slate-400">{lesson.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTargetGuide((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer ${
              showTargetGuide
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
            title="Mostrar ou ocultar o destaque da próxima tecla no teclado virtual"
          >
            {showTargetGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showTargetGuide ? 'Guia Ativo' : 'Modo Memória'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFingerColors((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer ${
              showFingerColors
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
            title="Colorir teclas por dedo/mão"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Cores dos Dedos</span>
          </button>

          <Button
            variant="ghost"
            size="sm"
            icon={<RotateCcw className="w-4 h-4" />}
            onClick={resetLesson}
          >
            Reiniciar
          </Button>
        </div>
      </div>

      {/* Live Metrics HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Item</p>
            <p className="text-lg font-display font-bold text-slate-800">
              {Math.min(itemIndex + 1, lesson.items.length)} / {lesson.items.length}
            </p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-indigo-500" />
        </div>

        <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Precisão</p>
            <p className="text-lg font-display font-bold text-emerald-600">{liveAccuracy}%</p>
          </div>
          <Target className="w-5 h-5 text-emerald-500" />
        </div>

        <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Sequência</p>
            <p className="text-lg font-display font-bold text-amber-500">{streak}</p>
          </div>
          <Flame className="w-5 h-5 text-amber-500" />
        </div>

        <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Tempo</p>
            <p className="text-lg font-display font-bold text-sky-600 tabular-nums">
              {formatSeconds(elapsedMs)}
            </p>
          </div>
          <Timer className="w-5 h-5 text-sky-500" />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-3">
        <ProgressBar
          value={progressPct}
          colorClass="bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400"
          heightClass="h-3"
          showLabel
        />
      </div>

      {/* Main Prompt Stage OR Completion Summary */}
      {!completedAttempt ? (
        <div className="bg-white rounded-3xl border-2 border-indigo-100 shadow-md p-6 sm:p-8 text-center space-y-5">
          {/* Emoji & Hint */}
          <div className="flex flex-col items-center gap-2">
            {currentItem.emoji && (
              <div className="w-16 h-16 rounded-3xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center text-4xl shadow-xs animate-float-slow">
                {currentItem.emoji}
              </div>
            )}
            {currentItem.hint && (
              <p className="text-sm sm:text-base font-bold text-slate-500">{currentItem.hint}</p>
            )}
          </div>

          {/* Character Tiles */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-2">
            {currentItem.text.split('').map((ch, idx) => {
              const isTyped = idx < charIndex;
              const isCurrent = idx === charIndex;
              const isSpace = ch === ' ';

              return (
                <div
                  key={`${itemIndex}-${idx}`}
                  className={`flex items-center justify-center font-display font-bold rounded-2xl border-2 border-b-4 transition-all duration-150 ${
                    isSpace
                      ? 'min-w-14 sm:min-w-20 h-14 sm:h-18 px-3 text-sm sm:text-base'
                      : 'w-12 sm:w-16 h-14 sm:h-18 text-2xl sm:text-4xl'
                  } ${
                    isTyped
                      ? 'bg-emerald-500 border-emerald-700 text-white scale-95'
                      : isCurrent
                        ? 'bg-indigo-600 border-indigo-800 text-white scale-110 shadow-lg shadow-indigo-200 ring-4 ring-indigo-200'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  {isSpace ? 'ESPAÇO' : ch}
                </div>
              );
            })}
          </div>

          {/* Row & Finger Hint Pill */}
          <div className="min-h-[34px] flex items-center justify-center">
            {wrongMessage ? (
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-extrabold">
                ⚠️ {wrongMessage}
              </span>
            ) : targetKeyMeta && targetFingerMeta ? (
              <span className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs sm:text-sm font-extrabold">
                <span className={`w-2.5 h-2.5 rounded-full ${targetFingerMeta.dotClass}`} />
                <span>{ROW_NAMES[targetKeyMeta.row]}</span>
                <span className="text-sky-300">•</span>
                <span>
                  {targetFingerMeta.hand} ({targetFingerMeta.label})
                </span>
              </span>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden bg-white rounded-3xl border-2 border-emerald-200 shadow-lg p-6 sm:p-8 text-center space-y-5 animate-pop-in">
          <ConfettiBurst />
          <div className="relative z-10 space-y-4">
            <div className="text-5xl">🎉</div>
            <div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-slate-800">
                Lição Concluída!
              </h3>
              <p className="text-sm font-bold text-slate-500 mt-1">
                {completedAttempt.stars === 3
                  ? 'Excelente! Você dominou essas teclas no QWERTY!'
                  : completedAttempt.stars === 2
                    ? 'Muito bem! Continue praticando para ficar ainda mais rápido!'
                    : 'Bom começo! Tente mais uma vez para melhorar sua precisão.'}
              </p>
            </div>

            <div className="flex justify-center">
              <StarRating stars={completedAttempt.stars} size="lg" animate />
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
                <p className="text-[11px] font-extrabold uppercase text-emerald-600">Precisão</p>
                <p className="text-xl font-display font-bold text-emerald-700">
                  {completedAttempt.accuracy}%
                </p>
              </div>
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3">
                <p className="text-[11px] font-extrabold uppercase text-sky-600">Ritmo</p>
                <p className="text-xl font-display font-bold text-sky-700">
                  {completedAttempt.charsPerMinute} <span className="text-xs">l/min</span>
                </p>
              </div>
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3">
                <p className="text-[11px] font-extrabold uppercase text-indigo-600">Tempo</p>
                <p className="text-xl font-display font-bold text-indigo-700">
                  {formatSeconds(completedAttempt.durationMs)}
                </p>
              </div>
            </div>

            {missedKeysList.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 max-w-md mx-auto">
                <p className="text-xs font-extrabold text-amber-800 mb-2">
                  Teclas para praticar mais um pouquinho:
                </p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {missedKeysList.map(([key, count]) => (
                    <span
                      key={key}
                      className="px-2.5 py-1 rounded-xl bg-white border border-amber-300 text-xs font-extrabold text-amber-900"
                    >
                      {key === ' ' ? 'ESPAÇO' : key} ({count}x)
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                icon={<RotateCcw className="w-4 h-4" />}
                onClick={resetLesson}
              >
                Praticar de Novo
              </Button>
              {hasNextLesson ? (
                <Button
                  variant="success"
                  icon={<ArrowRight className="w-4 h-4" />}
                  onClick={onNextLesson}
                >
                  Próxima Lição
                </Button>
              ) : (
                <Button variant="primary" onClick={onBackToLessons}>
                  Ver Todas as Lições
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Virtual QWERTY Keyboard */}
      <VirtualQwertyKeyboard
        targetKey={targetChar}
        focusKeys={lesson.focusKeys}
        showTargetGuide={showTargetGuide}
        showFingerColors={showFingerColors}
        feedbackKey={feedbackKey}
        onVirtualKeyPress={handleKeyInput}
      />

      <p className="text-center text-xs font-bold text-slate-400">
        Digite no seu teclado físico (ou clique nas teclas acima) para praticar.
      </p>
    </div>
  );
}
