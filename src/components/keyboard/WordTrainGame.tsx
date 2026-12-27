import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Flame,
  PackageCheck,
  Palette,
  RotateCcw,
  Target,
  TrainFront,
} from 'lucide-react';
import type { ChildProfile } from '../../types/game';
import type { KeyboardAttemptRecord } from '../../types/keyboard';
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

type TrainRouteId = 'animals' | 'everyday';

interface TrainCargoWord {
  word: string;
  cargoEmoji: string;
  cargoLabel: string;
  wagonColor: string;
}

const TRAIN_ROUTES: Record<
  TrainRouteId,
  { name: string; emoji: string; words: TrainCargoWord[] }
> = {
  animals: {
    name: 'Vila dos Bichos',
    emoji: '🐾',
    words: [
      { word: 'GATO', cargoEmoji: '🐱', cargoLabel: 'Gatinho', wagonColor: 'bg-amber-500 border-amber-700' },
      { word: 'PATO', cargoEmoji: '🦆', cargoLabel: 'Patinho', wagonColor: 'bg-sky-500 border-sky-700' },
      { word: 'SAPO', cargoEmoji: '🐸', cargoLabel: 'Sapinho', wagonColor: 'bg-emerald-500 border-emerald-700' },
      { word: 'VACA', cargoEmoji: '🐄', cargoLabel: 'Vaquinha', wagonColor: 'bg-indigo-500 border-indigo-700' },
      { word: 'LOBO', cargoEmoji: '🐺', cargoLabel: 'Lobo', wagonColor: 'bg-violet-500 border-violet-700' },
      { word: 'RATO', cargoEmoji: '🐭', cargoLabel: 'Ratinho', wagonColor: 'bg-rose-500 border-rose-700' },
      { word: 'FOCA', cargoEmoji: '🦭', cargoLabel: 'Foca', wagonColor: 'bg-cyan-500 border-cyan-700' },
      { word: 'ONÇA', cargoEmoji: '🐆', cargoLabel: 'Onça', wagonColor: 'bg-orange-500 border-orange-700' },
    ],
  },
  everyday: {
    name: 'Expresso do Dia a Dia',
    emoji: '🎁',
    words: [
      { word: 'CASA', cargoEmoji: '🏠', cargoLabel: 'Casinha', wagonColor: 'bg-rose-500 border-rose-700' },
      { word: 'BOLA', cargoEmoji: '⚽', cargoLabel: 'Bola', wagonColor: 'bg-emerald-500 border-emerald-700' },
      { word: 'PIPA', cargoEmoji: '🪁', cargoLabel: 'Pipa', wagonColor: 'bg-sky-500 border-sky-700' },
      { word: 'FLOR', cargoEmoji: '🌸', cargoLabel: 'Flor', wagonColor: 'bg-pink-500 border-pink-700' },
      { word: 'LAÇO', cargoEmoji: '🎀', cargoLabel: 'Laço', wagonColor: 'bg-fuchsia-500 border-fuchsia-700' },
      { word: 'BOLO', cargoEmoji: '🎂', cargoLabel: 'Bolo', wagonColor: 'bg-amber-500 border-amber-700' },
      { word: 'SUCO', cargoEmoji: '🧃', cargoLabel: 'Suco', wagonColor: 'bg-orange-500 border-orange-700' },
      { word: 'TREM', cargoEmoji: '🚂', cargoLabel: 'Trenzinho', wagonColor: 'bg-indigo-500 border-indigo-700' },
    ],
  },
};

interface WordTrainGameProps {
  activeChild: ChildProfile | null;
  onRecordAttempt: (attempt: KeyboardAttemptRecord) => void;
  onBack: () => void;
}

export function WordTrainGame({
  activeChild,
  onRecordAttempt,
  onBack,
}: WordTrainGameProps) {
  const [routeId, setRouteId] = useState<TrainRouteId>('animals');
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [cargoRevealed, setCargoRevealed] = useState(false);
  const [departing, setDeparting] = useState(false);

  const [correctChars, setCorrectChars] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [missedKeys, setMissedKeys] = useState<Record<string, number>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [completedAttempt, setCompletedAttempt] = useState<KeyboardAttemptRecord | null>(null);

  const [showTargetGuide, setShowTargetGuide] = useState(true);
  const [showFingerColors, setShowFingerColors] = useState(true);
  const [feedbackKey, setFeedbackKey] = useState<{ key: string; status: 'hit' | 'miss' } | null>(
    null
  );
  const [wrongMessage, setWrongMessage] = useState<string | null>(null);

  const feedbackTimerRef = useRef<number | null>(null);
  const transitionTimersRef = useRef<number[]>([]);

  const route = TRAIN_ROUTES[routeId];
  const currentTrain = route.words[wordIndex] ?? route.words[0];
  const targetChar =
    completedAttempt || cargoRevealed ? null : currentTrain.word[charIndex] ?? null;

  const clearTransitionTimers = useCallback(() => {
    for (const id of transitionTimersRef.current) {
      window.clearTimeout(id);
    }
    transitionTimersRef.current = [];
  }, []);

  const resetRoute = useCallback(
    (nextRoute?: TrainRouteId) => {
      clearTransitionTimers();
      if (nextRoute) setRouteId(nextRoute);
      setWordIndex(0);
      setCharIndex(0);
      setCargoRevealed(false);
      setDeparting(false);
      setCorrectChars(0);
      setMistakes(0);
      setStreak(0);
      setMissedKeys({});
      setStartedAt(null);
      setCompletedAttempt(null);
      setFeedbackKey(null);
      setWrongMessage(null);
    },
    [clearTransitionTimers]
  );

  useEffect(() => {
    return () => {
      clearTransitionTimers();
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, [clearTransitionTimers]);

  const totalCharsInRoute = useMemo(
    () => route.words.reduce((sum, w) => sum + w.word.length, 0),
    [route.words]
  );

  const progressPct = Math.round((correctChars / Math.max(1, totalCharsInRoute)) * 100);
  const liveAccuracy =
    correctChars + mistakes === 0
      ? 100
      : Math.round((correctChars / (correctChars + mistakes)) * 100);

  const flashKeyFeedback = useCallback((key: string, status: 'hit' | 'miss') => {
    setFeedbackKey({ key, status });
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedbackKey(null), 250);
  }, []);

  const handleKeyInput = useCallback(
    (normalizedKey: string) => {
      if (completedAttempt || cargoRevealed || !targetChar) return;

      const now = Date.now();
      const effectiveStart = startedAt ?? now;
      if (!startedAt) setStartedAt(now);

      if (normalizedKey === targetChar) {
        const nextCorrect = correctChars + 1;
        const nextStreak = streak + 1;
        setCorrectChars(nextCorrect);
        setStreak(nextStreak);
        setWrongMessage(null);
        flashKeyFeedback(normalizedKey, 'hit');

        const isLastChar = charIndex + 1 >= currentTrain.word.length;
        const isLastWord = wordIndex + 1 >= route.words.length;

        if (isLastChar) {
          // Reveal the cargo item at the end of the train!
          setCharIndex(currentTrain.word.length);
          setCargoRevealed(true);
          soundEngine.playWordComplete();

          if (isLastWord) {
            const finishTimer = window.setTimeout(() => {
              const durationMs = Math.max(1000, Date.now() - effectiveStart);
              const totalPresses = nextCorrect + mistakes;
              const accuracy = Math.round((nextCorrect / Math.max(1, totalPresses)) * 100);
              const charsPerMinute = Math.round((nextCorrect / durationMs) * 60000);
              const stars = computeKeyboardStars(accuracy);

              const record: KeyboardAttemptRecord = {
                id: `kb_train_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                childId: activeChild?.id ?? 'guest',
                lessonId: 'minigame-train',
                timestamp: new Date().toISOString(),
                durationMs,
                correctChars: nextCorrect,
                mistakes,
                accuracy,
                charsPerMinute,
                stars,
                missedKeys,
              };

              setCompletedAttempt(record);
              onRecordAttempt(record);
              soundEngine.playVictory();
            }, 1350);
            transitionTimersRef.current.push(finishTimer);
          } else {
            // Let the student admire the revealed cargo, then chug away to the next train!
            const departTimer = window.setTimeout(() => {
              setDeparting(true);
            }, 1250);
            const nextTimer = window.setTimeout(() => {
              setWordIndex((prev) => prev + 1);
              setCharIndex(0);
              setCargoRevealed(false);
              setDeparting(false);
            }, 1750);
            transitionTimersRef.current.push(departTimer, nextTimer);
          }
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
        setWrongMessage(`Você apertou "${normalizedKey}". O próximo vagão pede "${targetChar}"!`);
      }
    },
    [
      activeChild?.id,
      cargoRevealed,
      charIndex,
      completedAttempt,
      correctChars,
      currentTrain.word.length,
      flashKeyFeedback,
      missedKeys,
      mistakes,
      onRecordAttempt,
      route.words.length,
      startedAt,
      streak,
      targetChar,
      wordIndex,
    ]
  );

  // Listen to physical keyboard events
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (completedAttempt || cargoRevealed) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const normalized = normalizeKeyboardKey(e.key);
      if (!normalized) return;
      e.preventDefault();
      handleKeyInput(normalized);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cargoRevealed, completedAttempt, handleKeyInput]);

  const targetKeyMeta = targetChar ? QWERTY_KEY_MAP[targetChar] : null;
  const targetFingerMeta = targetKeyMeta ? FINGER_ZONE_META[targetKeyMeta.finger] : null;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            icon={<ArrowLeft className="w-4 h-4" />}
            onClick={onBack}
          >
            Voltar
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">🚂</span>
              <h2 className="font-display font-bold text-lg text-slate-800 leading-tight">
                Trem das Palavras
              </h2>
            </div>
            <p className="text-xs font-bold text-slate-400">
              Complete cada vagão de letra para revelar o item de carga no final do trem!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Route Selector */}
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {(Object.keys(TRAIN_ROUTES) as TrainRouteId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => resetRoute(id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  routeId === id
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {TRAIN_ROUTES[id].emoji} {TRAIN_ROUTES[id].name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowTargetGuide((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer ${
              showTargetGuide
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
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
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Cores</span>
          </button>

          <Button
            variant="ghost"
            size="sm"
            icon={<RotateCcw className="w-4 h-4" />}
            onClick={() => resetRoute()}
          >
            Reiniciar
          </Button>
        </div>
      </div>

      {/* HUD */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-2.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Estação</p>
            <p className="text-lg font-display font-bold text-indigo-600">
              {Math.min(wordIndex + 1, route.words.length)} / {route.words.length}
            </p>
          </div>
          <TrainFront className="w-5 h-5 text-indigo-500" />
        </div>
        <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-2.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Precisão</p>
            <p className="text-lg font-display font-bold text-emerald-600">{liveAccuracy}%</p>
          </div>
          <Target className="w-5 h-5 text-emerald-500" />
        </div>
        <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-2.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Sequência</p>
            <p className="text-lg font-display font-bold text-amber-500">{streak}</p>
          </div>
          <Flame className="w-5 h-5 text-amber-500" />
        </div>
      </div>

      <ProgressBar
        value={progressPct}
        colorClass="bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-500"
        heightClass="h-2.5"
      />

      {/* Railway Stage OR Final Station Summary */}
      {completedAttempt ? (
        <div className="relative overflow-hidden bg-white rounded-3xl border-2 border-emerald-200 shadow-lg p-6 sm:p-8 text-center space-y-5 animate-pop-in">
          <ConfettiBurst />
          <div className="relative z-10 space-y-4">
            <div className="text-5xl">🚉</div>
            <div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-slate-800">
                Todas as Cargas Entregues!
              </h3>
              <p className="text-sm font-bold text-slate-500">
                O Trem das Palavras completou a rota {route.name}!
              </p>
            </div>

            {/* Delivered Cargo Showcase */}
            <div className="flex flex-wrap items-center justify-center gap-2 py-1">
              {route.words.map((item) => (
                <div
                  key={item.word}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-900"
                >
                  <span className="text-lg">{item.cargoEmoji}</span>
                  <span>{item.word}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-center">
              <StarRating stars={completedAttempt.stars} size="lg" animate />
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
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
                <p className="text-[11px] font-extrabold uppercase text-indigo-600">Cargas</p>
                <p className="text-xl font-display font-bold text-indigo-700">
                  {route.words.length}/{route.words.length}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                icon={<ArrowLeft className="w-4 h-4" />}
                onClick={onBack}
              >
                Voltar às Lições
              </Button>
              <Button
                variant="success"
                icon={<RotateCcw className="w-4 h-4" />}
                onClick={() => resetRoute()}
              >
                Nova Viagem
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-3xl border-2 border-amber-200 bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 p-5 sm:p-7 shadow-md select-none">
          {/* Sky Decorations */}
          <div className="pointer-events-none absolute top-3 right-6 text-4xl animate-float-slow">
            ☀️
          </div>
          <div className="pointer-events-none absolute top-4 left-8 text-3xl opacity-80">☁️</div>
          <div className="pointer-events-none absolute top-6 left-1/2 text-3xl opacity-70">☁️</div>

          {/* Cargo Reveal Banner */}
          <div className="relative z-10 min-h-[42px] flex items-center justify-center mb-4">
            {cargoRevealed ? (
              <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-500 text-white font-display font-bold text-base sm:text-lg shadow-md animate-pop-in">
                <PackageCheck className="w-5 h-5" />
                <span>
                  Carga revelada: {currentTrain.cargoEmoji} {currentTrain.word} (
                  {currentTrain.cargoLabel})!
                </span>
              </div>
            ) : wrongMessage ? (
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-extrabold">
                ⚠️ {wrongMessage}
              </span>
            ) : targetKeyMeta && targetFingerMeta ? (
              <span className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-sky-200 text-sky-900 text-xs sm:text-sm font-extrabold shadow-xs">
                <span className={`w-2.5 h-2.5 rounded-full ${targetFingerMeta.dotClass}`} />
                <span>{ROW_NAMES[targetKeyMeta.row]}</span>
                <span className="text-sky-300">•</span>
                <span>
                  {targetFingerMeta.hand} ({targetFingerMeta.label})
                </span>
              </span>
            ) : null}
          </div>

          {/* Train Track Assembly */}
          <div className="relative z-10 pt-5 pb-4 overflow-x-auto">
            <div
              className={`flex items-end justify-center gap-0 min-w-max mx-auto transition-transform duration-500 ease-in ${
                departing ? '-translate-x-[120%] opacity-0' : 'translate-x-0 opacity-100'
              }`}
            >
              {/* Locomotive (Front) */}
              <div className="relative flex flex-col items-center mr-1">
                <span
                  aria-hidden="true"
                  className="absolute -top-7 left-3 text-xl opacity-80 animate-float-slow"
                >
                  💨
                </span>
                <div className="relative w-20 sm:w-24 h-20 sm:h-22 rounded-t-3xl rounded-bl-2xl rounded-br-lg bg-gradient-to-br from-rose-500 to-red-600 border-2 border-red-800 shadow-md flex flex-col items-center justify-center text-white">
                  {/* Chimney */}
                  <div className="absolute -top-3.5 left-3 w-4 h-4 rounded-t-md bg-slate-800 border border-slate-900" />
                  {/* Cab window */}
                  <div className="w-8 h-6 rounded-lg bg-sky-100 border-2 border-red-900/40 flex items-center justify-center text-sm">
                    🧑‍✈️
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider mt-1 text-rose-100">
                    Expresso
                  </span>
                </div>
                {/* Wheels */}
                <div className="flex items-center justify-around w-16 -mt-2">
                  <span className="w-5 h-5 rounded-full bg-slate-800 border-2 border-amber-300 shadow-xs" />
                  <span className="w-5 h-5 rounded-full bg-slate-800 border-2 border-amber-300 shadow-xs" />
                </div>
              </div>

              {/* Letter Wagons */}
              {currentTrain.word.split('').map((ch, idx) => {
                const isTyped = idx < charIndex;
                const isCurrent = !cargoRevealed && idx === charIndex;

                return (
                  <div key={`${wordIndex}-${idx}`} className="flex items-end">
                    {/* Coupler bar */}
                    <div className="w-2.5 sm:w-3.5 h-2 bg-slate-700 rounded-full mb-5" />

                    {/* Wagon */}
                    <div className="relative flex flex-col items-center">
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-6 text-base animate-bounce"
                        >
                          ⬇️
                        </span>
                      )}

                      <div
                        className={`w-14 sm:w-18 h-16 sm:h-20 rounded-2xl border-2 border-b-4 shadow-md flex flex-col items-center justify-center transition-all duration-200 ${
                          isTyped
                            ? 'bg-emerald-500 border-emerald-700 text-white'
                            : isCurrent
                              ? 'bg-indigo-600 border-indigo-800 text-white scale-110 ring-4 ring-amber-300 z-10'
                              : 'bg-white border-slate-300 text-slate-500'
                        }`}
                      >
                        <span className="font-display font-bold text-2xl sm:text-3xl leading-none">
                          {ch}
                        </span>
                        <span
                          className={`text-[9px] font-extrabold uppercase mt-1 ${
                            isTyped || isCurrent ? 'text-white/80' : 'text-slate-400'
                          }`}
                        >
                          {isTyped ? 'ok!' : `v${idx + 1}`}
                        </span>
                      </div>

                      {/* Wagon Wheels */}
                      <div className="flex items-center justify-around w-11 -mt-2">
                        <span className="w-4 h-4 rounded-full bg-slate-800 border-2 border-slate-300" />
                        <span className="w-4 h-4 rounded-full bg-slate-800 border-2 border-slate-300" />
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Final Cargo Wagon */}
              <div className="flex items-end">
                {/* Coupler bar */}
                <div className="w-2.5 sm:w-3.5 h-2 bg-slate-700 rounded-full mb-5" />

                <div className="relative flex flex-col items-center">
                  {/* Cargo Item sitting on flatbed */}
                  <div
                    className={`w-20 sm:w-24 h-18 sm:h-21 rounded-2xl border-2 border-b-4 shadow-md flex flex-col items-center justify-center transition-all duration-300 ${
                      cargoRevealed
                        ? 'bg-gradient-to-br from-amber-300 to-yellow-400 border-amber-600 scale-110 ring-4 ring-emerald-300'
                        : 'bg-amber-100 border-amber-400 border-dashed'
                    }`}
                  >
                    {cargoRevealed ? (
                      <div className="flex flex-col items-center animate-pop-in">
                        <span className="text-3xl sm:text-4xl leading-none">
                          {currentTrain.cargoEmoji}
                        </span>
                        <span className="text-[10px] font-extrabold text-amber-950 mt-0.5">
                          {currentTrain.cargoLabel}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center text-amber-700">
                        <span className="text-2xl sm:text-3xl leading-none">📦</span>
                        <span className="text-[9px] font-extrabold uppercase mt-0.5">
                          Carga ?
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Cargo Wagon Wheels */}
                  <div className="flex items-center justify-around w-14 -mt-2">
                    <span className="w-4 h-4 rounded-full bg-slate-800 border-2 border-amber-300" />
                    <span className="w-4 h-4 rounded-full bg-slate-800 border-2 border-amber-300" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Railroad Track */}
          <div className="relative z-10 -mt-2">
            <div className="h-2 bg-slate-600 rounded-full w-full shadow-xs" />
            <div className="flex justify-between px-2 mt-0.5">
              {Array.from({ length: 18 }).map((_, i) => (
                <span key={i} className="w-2.5 h-2 rounded-xs bg-amber-800/75" />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Virtual QWERTY Keyboard */}
      <VirtualQwertyKeyboard
        targetKey={targetChar}
        showTargetGuide={showTargetGuide}
        showFingerColors={showFingerColors}
        feedbackKey={feedbackKey}
        onVirtualKeyPress={handleKeyInput}
      />
    </div>
  );
}
