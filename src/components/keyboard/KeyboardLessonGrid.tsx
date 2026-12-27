import { useState } from 'react';
import { Keyboard, Play, Sparkles, Trophy } from 'lucide-react';
import type { ChildProfile } from '../../types/game';
import type { KeyboardAttemptRecord, KeyboardLesson } from '../../types/keyboard';
import { StarRating } from '../ui/StarRating';
import { ProgressBar } from '../ui/ProgressBar';

interface KeyboardLessonGridProps {
  lessons: KeyboardLesson[];
  activeChild: ChildProfile | null;
  getBestAttempt: (lessonId: string) => KeyboardAttemptRecord | null;
  getAttemptsCount: (lessonId: string) => number;
  onSelectLesson: (lessonId: string) => void;
  onSelectMinigame: (minigameId: 'rain' | 'train') => void;
  onOpenChildSelector: () => void;
}

type LessonFilter = 'all' | 'qwerty' | 'writing';

const DIFFICULTY_STYLES = {
  iniciante: { label: 'Iniciante', className: 'bg-emerald-100 text-emerald-700' },
  basico: { label: 'Básico', className: 'bg-sky-100 text-sky-700' },
  pratica: { label: 'Prática', className: 'bg-violet-100 text-violet-700' },
};

const TYPE_LABELS = {
  keys: 'Reconhecimento QWERTY',
  syllables: 'Sílabas',
  words: 'Palavras',
  phrases: 'Frases Curtas',
};

export function KeyboardLessonGrid({
  lessons,
  activeChild,
  getBestAttempt,
  getAttemptsCount,
  onSelectLesson,
  onSelectMinigame,
  onOpenChildSelector,
}: KeyboardLessonGridProps) {
  const [filter, setFilter] = useState<LessonFilter>('all');

  const completedCount = lessons.filter((l) => Boolean(getBestAttempt(l.id))).length;
  const totalStars = lessons.reduce((sum, l) => sum + (getBestAttempt(l.id)?.stars ?? 0), 0);
  const maxStars = lessons.length * 3;
  const completionPct = Math.round((completedCount / Math.max(1, lessons.length)) * 100);

  const visibleLessons = lessons.filter((lesson) => {
    if (filter === 'qwerty') return lesson.type === 'keys';
    if (filter === 'writing') return lesson.type !== 'keys';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white p-6 sm:p-8 shadow-lg shadow-indigo-200/70">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-extrabold tracking-wide uppercase">
              <Keyboard className="w-3.5 h-3.5" />
              Oficina de Teclado QWERTY
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold">
              Descubra o Teclado e Comece a Escrever!
            </h2>
            <p className="text-sm sm:text-base text-indigo-100 font-medium">
              Exercícios guiados passo a passo para reconhecer as fileiras do padrão{' '}
              <strong className="text-white">QWERTY</strong>, localizar vogais e formar as
              primeiras sílabas, palavras e frases.
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-4 min-w-[230px] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-indigo-100">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-300" />
                Progresso no Teclado
              </span>
              <span>
                {completedCount}/{lessons.length}
              </span>
            </div>
            <ProgressBar
              value={completionPct}
              colorClass="bg-gradient-to-r from-amber-300 to-emerald-300"
              heightClass="h-2.5"
            />
            <div className="flex items-center justify-between text-xs font-bold text-indigo-100">
              <span>
                {activeChild ? `${activeChild.avatarEmoji} ${activeChild.name}` : 'Selecione um aluno'}
              </span>
              <span className="text-amber-200 font-extrabold">
                ⭐ {totalStars}/{maxStars}
              </span>
            </div>
            {!activeChild && (
              <button
                type="button"
                onClick={onOpenChildSelector}
                className="w-full mt-1 py-1.5 px-3 rounded-xl bg-white text-indigo-700 font-extrabold text-xs hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                Escolher Aluno
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Featured Minigames Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-display font-bold text-slate-800 flex items-center gap-2">
            <span>🎮</span>
            <span>Minigames de Teclado</span>
          </h3>
          <span className="text-xs font-bold text-slate-400">
            Pratique brincando • Salva nas estatísticas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Chuva de Letras Card */}
          {(() => {
            const bestRain = getBestAttempt('minigame-rain');
            const rainCount = getAttemptsCount('minigame-rain');
            return (
              <div className="bg-white rounded-3xl border-2 border-sky-200 hover:border-sky-400 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col">
                <div className="bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 p-4 text-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl">
                      🌧️
                    </div>
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-100 block">
                        Minigame • Reflexo QWERTY
                      </span>
                      <h4 className="font-display font-bold text-xl leading-tight">
                        Chuva de Letras
                      </h4>
                    </div>
                  </div>
                  <StarRating stars={bestRain?.stars ?? 0} size="sm" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <p className="text-sm text-slate-600 font-medium">
                    As letras caem do céu como gotinhas de chuva! Aperte a tecla certa antes que
                    cheguem ao gramado.
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-400">
                      {bestRain
                        ? `Melhor: ${bestRain.accuracy}% • ${rainCount} ${
                            rainCount === 1 ? 'partida' : 'partidas'
                          }`
                        : '3 velocidades • 4 grupos de teclas'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectMinigame('rain')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white text-xs sm:text-sm font-extrabold shadow-sm border-b-4 border-sky-700 active:translate-y-0.5 transition-all cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Jogar</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Trem das Palavras Card */}
          {(() => {
            const bestTrain = getBestAttempt('minigame-train');
            const trainCount = getAttemptsCount('minigame-train');
            return (
              <div className="bg-white rounded-3xl border-2 border-amber-200 hover:border-amber-400 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col">
                <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-4 text-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl">
                      🚂
                    </div>
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-100 block">
                        Minigame • Escrita em Vagões
                      </span>
                      <h4 className="font-display font-bold text-xl leading-tight">
                        Trem das Palavras
                      </h4>
                    </div>
                  </div>
                  <StarRating stars={bestTrain?.stars ?? 0} size="sm" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <p className="text-sm text-slate-600 font-medium">
                    Cada letra é um vagão do trem! Digite toda a palavra para abrir a caixa e
                    descobrir o item de carga no final.
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-400">
                      {bestTrain
                        ? `Melhor: ${bestTrain.accuracy}% • ${trainCount} ${
                            trainCount === 1 ? 'viagem' : 'viagens'
                          }`
                        : '2 rotas • 8 cargas surpresa'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectMinigame('train')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white text-xs sm:text-sm font-extrabold shadow-sm border-b-4 border-amber-700 active:translate-y-0.5 transition-all cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Jogar</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center bg-white p-1 rounded-2xl border-2 border-slate-200/80 shadow-xs">
          {(
            [
              { id: 'all', label: 'Todas as Lições' },
              { id: 'qwerty', label: 'Mapa QWERTY' },
              { id: 'writing', label: 'Sílabas e Escrita' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                filter === item.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          Dica: comece pela Lição 1 para sentir as teclas guia F e J!
        </p>
      </div>

      {/* Lesson Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleLessons.map((lesson) => {
          const best = getBestAttempt(lesson.id);
          const count = getAttemptsCount(lesson.id);
          const diff = DIFFICULTY_STYLES[lesson.difficulty];

          return (
            <div
              key={lesson.id}
              className="group bg-white rounded-3xl border-2 border-slate-200/80 hover:border-indigo-300 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col"
            >
              {/* Top Gradient Strip */}
              <div
                className={`bg-gradient-to-r ${lesson.gradient} p-4 text-white flex items-center justify-between`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl shadow-inner">
                    {lesson.emoji}
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/85 block">
                      Lição {lesson.order} • {TYPE_LABELS[lesson.type]}
                    </span>
                    <h3 className="font-display font-bold text-lg leading-tight">
                      {lesson.title}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${diff.className}`}
                    >
                      {diff.label}
                    </span>
                    <StarRating stars={best?.stars ?? 0} size="sm" />
                  </div>

                  <p className="text-sm text-slate-600 font-medium leading-relaxed">
                    {lesson.description}
                  </p>

                  {lesson.focusKeys.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {lesson.focusKeys.slice(0, 10).map((k) => (
                        <span
                          key={k}
                          className="px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-extrabold text-slate-600"
                        >
                          {k === ' ' ? 'ESPAÇO' : k}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs font-bold text-slate-400">
                    {best ? (
                      <span>
                        Melhor: <strong className="text-emerald-600">{best.accuracy}%</strong> •{' '}
                        {count} {count === 1 ? 'vez' : 'vezes'}
                      </span>
                    ) : (
                      <span>{lesson.items.length} exercícios</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectLesson(lesson.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-extrabold shadow-sm shadow-indigo-200 border-b-4 border-indigo-800 active:translate-y-0.5 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{best ? 'Praticar' : 'Começar'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
