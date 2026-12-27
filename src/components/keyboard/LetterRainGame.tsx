import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CloudRain,
  Eye,
  EyeOff,
  Flame,
  Palette,
  Play,
  RotateCcw,
  Target,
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

type RainKeySet = 'home' | 'vowels' | 'top' | 'all';
type RainSpeed = 'slow' | 'medium' | 'fast';

interface FallingDrop {
  id: number;
  letter: string;
  x: number; // percentage 10..90
  y: number; // percentage 0..100
  speed: number; // % per second
  colorClass: string;
}

interface SplashEffect {
  id: number;
  x: number;
  y: number;
  letter: string;
  kind: 'hit' | 'ground';
}

interface LetterRainGameProps {
  activeChild: ChildProfile | null;
  onRecordAttempt: (attempt: KeyboardAttemptRecord) => void;
  onBack: () => void;
}

const KEY_SETS: Record<RainKeySet, { label: string; keys: string[] }> = {
  home: {
    label: 'Fileira Guia (ASDF...)',
    keys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ç'],
  },
  vowels: {
    label: 'Vogais (A E I O U)',
    keys: ['A', 'E', 'I', 'O', 'U'],
  },
  top: {
    label: 'Fileira QWERTY',
    keys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  },
  all: {
    label: 'Teclado Completo',
    keys: 'QWERTYUIOPASDFGHJKLÇZXCVBNM'.split(''),
  },
};

const SPEED_CONFIG: Record<
  RainSpeed,
  { label: string; baseSpeed: number; spawnMs: number; maxActive: number }
> = {
  slow: { label: 'Brisa (Fácil)', baseSpeed: 11, spawnMs: 2100, maxActive: 2 },
  medium: { label: 'Chuva Leve', baseSpeed: 16, spawnMs: 1600, maxActive: 3 },
  fast: { label: 'Tempestade', baseSpeed: 22, spawnMs: 1200, maxActive: 3 },
};

const DROP_COLORS = [
  'from-sky-400 to-blue-600 border-blue-700',
  'from-indigo-400 to-violet-600 border-violet-700',
  'from-cyan-400 to-teal-600 border-teal-700',
  'from-fuchsia-400 to-purple-600 border-purple-700',
];

const TOTAL_DROPS_PER_ROUND = 15;

export function LetterRainGame({
  activeChild,
  onRecordAttempt,
  onBack,
}: LetterRainGameProps) {
  const [keySet, setKeySet] = useState<RainKeySet>('home');
  const [speed, setSpeed] = useState<RainSpeed>('slow');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');

  const [drops, setDrops] = useState<FallingDrop[]>([]);
  const [splashes, setSplashes] = useState<SplashEffect[]>([]);
  const [caughtCount, setCaughtCount] = useState(0);
  const [missedGroundCount, setMissedGroundCount] = useState(0);
  const [wrongPresses, setWrongPresses] = useState(0);
  const [streak, setStreak] = useState(0);
  const [completedAttempt, setCompletedAttempt] = useState<KeyboardAttemptRecord | null>(null);

  const [showTargetGuide, setShowTargetGuide] = useState(true);
  const [showFingerColors, setShowFingerColors] = useState(true);
  const [feedbackKey, setFeedbackKey] = useState<{ key: string; status: 'hit' | 'miss' } | null>(
    null
  );

  // Refs for stable animation loop
  const dropsRef = useRef<FallingDrop[]>([]);
  const spawnedCountRef = useRef(0);
  const resolvedCountRef = useRef(0);
  const caughtRef = useRef(0);
  const wrongPressesRef = useRef(0);
  const missedKeysRef = useRef<Record<string, number>>({});
  const startedAtRef = useRef<number>(0);
  const nextDropIdRef = useRef(1);
  const lastSpawnAtRef = useRef(0);
  const feedbackTimerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const flashKeyFeedback = useCallback((key: string, status: 'hit' | 'miss') => {
    setFeedbackKey({ key, status });
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedbackKey(null), 240);
  }, []);

  const addSplash = useCallback((x: number, y: number, letter: string, kind: 'hit' | 'ground') => {
    const id = Date.now() + Math.random();
    setSplashes((prev) => [...prev, { id, x, y, letter, kind }]);
    window.setTimeout(() => {
      setSplashes((prev) => prev.filter((s) => s.id !== id));
    }, 550);
  }, []);

  const finishRound = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const durationMs = Math.max(1000, Date.now() - startedAtRef.current);
    const correct = caughtRef.current;
    const totalErrors = wrongPressesRef.current + (TOTAL_DROPS_PER_ROUND - correct);
    const accuracy = Math.round((correct / Math.max(1, correct + totalErrors)) * 100);
    const charsPerMinute = Math.round((correct / durationMs) * 60000);
    const stars = computeKeyboardStars(accuracy);

    const record: KeyboardAttemptRecord = {
      id: `kb_rain_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      childId: activeChild?.id ?? 'guest',
      lessonId: 'minigame-rain',
      timestamp: new Date().toISOString(),
      durationMs,
      correctChars: correct,
      mistakes: totalErrors,
      accuracy,
      charsPerMinute,
      stars,
      missedKeys: { ...missedKeysRef.current },
    };

    dropsRef.current = [];
    setDrops([]);
    setCompletedAttempt(record);
    setPhase('finished');
    onRecordAttempt(record);
    soundEngine.playVictory();
  }, [activeChild?.id, onRecordAttempt]);

  const spawnDrop = useCallback(() => {
    const pool = KEY_SETS[keySet].keys;
    const activeLetters = new Set(dropsRef.current.map((d) => d.letter));
    const available = pool.filter((k) => !activeLetters.has(k));
    const pickPool = available.length > 0 ? available : pool;
    const letter = pickPool[Math.floor(Math.random() * pickPool.length)];
    const cfg = SPEED_CONFIG[speed];

    // Pick an x position that avoids overlapping existing drops
    let x = 14 + Math.random() * 72;
    for (let tries = 0; tries < 5; tries++) {
      const candidate = 14 + Math.random() * 72;
      const tooClose = dropsRef.current.some(
        (d) => d.y < 30 && Math.abs(d.x - candidate) < 16
      );
      if (!tooClose) {
        x = candidate;
        break;
      }
    }

    const newDrop: FallingDrop = {
      id: nextDropIdRef.current++,
      letter,
      x,
      y: 2,
      speed: cfg.baseSpeed * (0.9 + Math.random() * 0.2),
      colorClass: DROP_COLORS[nextDropIdRef.current % DROP_COLORS.length],
    };

    spawnedCountRef.current += 1;
    dropsRef.current = [...dropsRef.current, newDrop];
    setDrops(dropsRef.current);
  }, [keySet, speed]);

  const startRound = useCallback(() => {
    dropsRef.current = [];
    spawnedCountRef.current = 0;
    resolvedCountRef.current = 0;
    caughtRef.current = 0;
    wrongPressesRef.current = 0;
    missedKeysRef.current = {};
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    lastSpawnAtRef.current = 0;

    setDrops([]);
    setSplashes([]);
    setCaughtCount(0);
    setMissedGroundCount(0);
    setWrongPresses(0);
    setStreak(0);
    setCompletedAttempt(null);
    setPhase('playing');
    soundEngine.playStart();
  }, []);

  // Animation loop while playing
  useEffect(() => {
    if (phase !== 'playing') return;

    let rafId = 0;
    let lastFrame = performance.now();
    const cfg = SPEED_CONFIG[speed];

    // Spawn first drop right away
    spawnDrop();
    lastSpawnAtRef.current = performance.now();

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const dt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;

      // Spawn new drop if needed
      if (
        spawnedCountRef.current < TOTAL_DROPS_PER_ROUND &&
        dropsRef.current.length < cfg.maxActive &&
        (dropsRef.current.length === 0 || now - lastSpawnAtRef.current >= cfg.spawnMs)
      ) {
        spawnDrop();
        lastSpawnAtRef.current = now;
      }

      // Advance drops
      const surviving: FallingDrop[] = [];
      let groundedAny = false;

      for (const drop of dropsRef.current) {
        const nextY = drop.y + drop.speed * dt;
        if (nextY >= 86) {
          groundedAny = true;
          resolvedCountRef.current += 1;
          missedKeysRef.current[drop.letter] = (missedKeysRef.current[drop.letter] ?? 0) + 1;
          addSplash(drop.x, 86, drop.letter, 'ground');
        } else {
          surviving.push({ ...drop, y: nextY });
        }
      }

      if (groundedAny) {
        setMissedGroundCount((prev) => prev + 1);
        setStreak(0);
        soundEngine.playOffTrack();
      }

      dropsRef.current = surviving;
      setDrops(surviving);

      if (resolvedCountRef.current >= TOTAL_DROPS_PER_ROUND) {
        finishRound();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, speed, spawnDrop, addSplash, finishRound]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  // Lowest falling drop is the primary guided target
  const primaryDrop = useMemo(() => {
    if (drops.length === 0) return null;
    return drops.reduce((lowest, d) => (d.y > lowest.y ? d : lowest), drops[0]);
  }, [drops]);

  const handleKeyInput = useCallback(
    (normalizedKey: string) => {
      if (phase !== 'playing' || finishedRef.current) return;

      // Find lowest matching drop
      const matching = dropsRef.current
        .filter((d) => d.letter === normalizedKey)
        .sort((a, b) => b.y - a.y);

      if (matching.length > 0) {
        const hit = matching[0];
        dropsRef.current = dropsRef.current.filter((d) => d.id !== hit.id);
        setDrops(dropsRef.current);
        addSplash(hit.x, hit.y, hit.letter, 'hit');

        caughtRef.current += 1;
        resolvedCountRef.current += 1;
        setCaughtCount(caughtRef.current);
        setStreak((prev) => {
          const next = prev + 1;
          soundEngine.playKeyHit(next);
          return next;
        });
        flashKeyFeedback(normalizedKey, 'hit');

        if (resolvedCountRef.current >= TOTAL_DROPS_PER_ROUND) {
          finishRound();
        }
      } else {
        wrongPressesRef.current += 1;
        setWrongPresses(wrongPressesRef.current);
        setStreak(0);
        if (primaryDrop) {
          missedKeysRef.current[primaryDrop.letter] =
            (missedKeysRef.current[primaryDrop.letter] ?? 0) + 1;
        }
        flashKeyFeedback(normalizedKey, 'miss');
        soundEngine.playOffTrack();
      }
    },
    [addSplash, finishRound, flashKeyFeedback, phase, primaryDrop]
  );

  // Physical keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (phase !== 'playing') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const normalized = normalizeKeyboardKey(e.key);
      if (!normalized) return;
      e.preventDefault();
      handleKeyInput(normalized);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleKeyInput]);

  const resolvedTotal = caughtCount + missedGroundCount;
  const progressPct = Math.round((resolvedTotal / TOTAL_DROPS_PER_ROUND) * 100);
  const liveAccuracy =
    caughtCount + wrongPresses + missedGroundCount === 0
      ? 100
      : Math.round(
          (caughtCount / (caughtCount + wrongPresses + missedGroundCount)) * 100
        );

  const targetMeta = primaryDrop ? QWERTY_KEY_MAP[primaryDrop.letter] : null;
  const fingerMeta = targetMeta ? FINGER_ZONE_META[targetMeta.finger] : null;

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
              <span className="text-xl">🌧️</span>
              <h2 className="font-display font-bold text-lg text-slate-800 leading-tight">
                Chuva de Letras
              </h2>
            </div>
            <p className="text-xs font-bold text-slate-400">
              Aperte a tecla de cada gotinha antes que ela chegue ao gramado!
            </p>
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
            <span>Cores dos Dedos</span>
          </button>

          {phase === 'playing' && (
            <Button
              variant="ghost"
              size="sm"
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={startRound}
            >
              Reiniciar
            </Button>
          )}
        </div>
      </div>

      {/* HUD */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border-2 border-slate-200/70 px-4 py-2.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-slate-400">Gotinhas</p>
            <p className="text-lg font-display font-bold text-sky-600">
              {caughtCount} / {TOTAL_DROPS_PER_ROUND}
            </p>
          </div>
          <CloudRain className="w-5 h-5 text-sky-500" />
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
        colorClass="bg-gradient-to-r from-sky-400 via-indigo-500 to-emerald-400"
        heightClass="h-2.5"
      />

      {/* Rain Sky Arena */}
      {phase === 'finished' && completedAttempt ? (
        <div className="relative overflow-hidden bg-white rounded-3xl border-2 border-emerald-200 shadow-lg p-6 sm:p-8 text-center space-y-4 animate-pop-in">
          <ConfettiBurst />
          <div className="relative z-10 space-y-4">
            <div className="text-5xl">🌈</div>
            <div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-slate-800">
                Arco-Íris Desbloqueado!
              </h3>
              <p className="text-sm font-bold text-slate-500">
                Você pegou {caughtCount} de {TOTAL_DROPS_PER_ROUND} gotinhas de letra!
              </p>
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
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
                <p className="text-[11px] font-extrabold uppercase text-amber-600">Acertos</p>
                <p className="text-xl font-display font-bold text-amber-700">
                  {caughtCount}/{TOTAL_DROPS_PER_ROUND}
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
                onClick={startRound}
              >
                Jogar Novamente
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative h-[300px] sm:h-[340px] rounded-3xl overflow-hidden border-2 border-sky-200 bg-gradient-to-b from-sky-400 via-sky-200 to-sky-100 shadow-inner select-none">
          {/* Decorative Clouds */}
          <div className="pointer-events-none absolute top-2 left-6 text-4xl opacity-80">☁️</div>
          <div className="pointer-events-none absolute top-4 left-1/3 text-5xl opacity-75">☁️</div>
          <div className="pointer-events-none absolute top-2 right-10 text-4xl opacity-85">☁️</div>

          {/* Ground Grass */}
          <div className="pointer-events-none absolute bottom-0 inset-x-0 h-11 bg-gradient-to-t from-emerald-500 to-emerald-400 border-t-4 border-emerald-600/30 flex items-center justify-around px-6 text-lg">
            <span>🌱</span>
            <span>🌼</span>
            <span>🌿</span>
            <span>🌷</span>
            <span>🌱</span>
          </div>

          {/* Ready Overlay with Settings */}
          {phase === 'ready' && (
            <div className="absolute inset-0 z-20 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-5 text-center space-y-4">
              <div className="space-y-1">
                <h3 className="text-2xl font-display font-bold text-slate-800">
                  Prepare-se para a Chuva de Letras! ☔
                </h3>
                <p className="text-xs sm:text-sm font-bold text-slate-500">
                  Escolha quais teclas vão cair e a velocidade das gotinhas.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {(Object.keys(KEY_SETS) as RainKeySet[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setKeySet(id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                      keySet === id
                        ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    {KEY_SETS[id].label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {(Object.keys(SPEED_CONFIG) as RainSpeed[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSpeed(id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                      speed === id
                        ? 'bg-sky-500 border-sky-600 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300'
                    }`}
                  >
                    {SPEED_CONFIG[id].label}
                  </button>
                ))}
              </div>

              <Button
                variant="success"
                size="lg"
                icon={<Play className="w-5 h-5 fill-current" />}
                onClick={startRound}
              >
                Começar Chuva!
              </Button>
            </div>
          )}

          {/* Falling Letter Raindrops */}
          {drops.map((drop) => {
            const isPrimary = primaryDrop?.id === drop.id;
            return (
              <div
                key={drop.id}
                style={{
                  left: `${drop.x}%`,
                  top: `${drop.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute z-10 w-13 h-15 sm:w-15 sm:h-17 rounded-b-full rounded-tl-full rotate-45 bg-gradient-to-br ${drop.colorClass} border-2 shadow-md flex items-center justify-center transition-shadow ${
                  isPrimary ? 'ring-4 ring-amber-300 shadow-lg scale-110' : ''
                }`}
              >
                <span className="-rotate-45 font-display font-bold text-xl sm:text-2xl text-white drop-shadow-sm">
                  {drop.letter}
                </span>
              </div>
            );
          })}

          {/* Splash Effects */}
          {splashes.map((s) => (
            <div
              key={s.id}
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`pointer-events-none absolute z-20 font-display font-bold text-lg animate-pop-in ${
                s.kind === 'hit' ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {s.kind === 'hit' ? `✨ ${s.letter}!` : `💦 ${s.letter}`}
            </div>
          ))}

          {/* Target hint pill */}
          {phase === 'playing' && targetMeta && fingerMeta && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-sky-200 text-sky-900 text-xs font-extrabold shadow-xs whitespace-nowrap">
                <span className={`w-2.5 h-2.5 rounded-full ${fingerMeta.dotClass}`} />
                <span>
                  Próxima: <strong>{primaryDrop?.letter}</strong> • {ROW_NAMES[targetMeta.row]} (
                  {fingerMeta.hand})
                </span>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Virtual QWERTY Keyboard */}
      <VirtualQwertyKeyboard
        targetKey={phase === 'playing' ? (primaryDrop?.letter ?? null) : null}
        focusKeys={KEY_SETS[keySet].keys}
        showTargetGuide={showTargetGuide}
        showFingerColors={showFingerColors}
        feedbackKey={feedbackKey}
        onVirtualKeyPress={handleKeyInput}
      />
    </div>
  );
}
