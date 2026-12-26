import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ChevronLeft, FastForward, Sparkles } from 'lucide-react';
import type { CutsceneSlide, StageDefinition, StoryChapter } from '../../types/game';
import { soundEngine } from '../../engine/soundEffects';
import { Button } from '../ui/Button';

interface StoryCutsceneProps {
  open: boolean;
  stage: StageDefinition;
  chapter: StoryChapter;
  slides: CutsceneSlide[];
  childName?: string;
  ctaLabel?: string;
  isFinale?: boolean;
  onFinish: () => void;
}

export function StoryCutscene({
  open,
  stage,
  chapter,
  slides,
  childName,
  ctaLabel = 'Vamos Jogar!',
  isFinale = false,
  onFinish,
}: StoryCutsceneProps) {
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setSlideIndex(0);
    }
  }, [open, stage.id, isFinale]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onFinish();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (slideIndex < slides.length - 1) {
          soundEngine.playPageTurn();
          setSlideIndex((prev) => prev + 1);
        } else {
          soundEngine.playStart();
          onFinish();
        }
      } else if (e.key === 'ArrowLeft' && slideIndex > 0) {
        soundEngine.playPageTurn();
        setSlideIndex((prev) => prev - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, slideIndex, slides.length, onFinish]);

  if (!open || slides.length === 0) return null;

  const current = slides[Math.min(slideIndex, slides.length - 1)];
  const isLast = slideIndex >= slides.length - 1;

  const handleNext = () => {
    if (isLast) {
      soundEngine.playStart();
      onFinish();
    } else {
      soundEngine.playPageTurn();
      setSlideIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (slideIndex > 0) {
      soundEngine.playPageTurn();
      setSlideIndex((prev) => prev - 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`História da Fase ${stage.id}`}
    >
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border-4 border-white overflow-hidden animate-pop-in my-auto">
        {/* Animated Illustrated Stage Scene */}
        <div
          className="relative px-6 pt-5 pb-7 overflow-hidden"
          style={{
            background: isFinale
              ? 'linear-gradient(145deg, #1e1b4b, #581c87, #0f172a)'
              : `linear-gradient(145deg, ${stage.theme.skyFrom}, ${stage.theme.skyTo})`,
          }}
        >
          {/* Top Chapter Pill & Skip */}
          <div className="flex items-center justify-between gap-2 mb-5 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white/90 text-slate-800 shadow-sm">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>{isFinale ? 'Final da Aventura' : chapter.title}</span>
            </span>

            <button
              type="button"
              onClick={onFinish}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-900/20 hover:bg-slate-900/35 text-white backdrop-blur-sm transition-colors cursor-pointer"
            >
              <span>Pular</span>
              <FastForward className="w-3 h-3" />
            </button>
          </div>

          {/* Animated Characters & Scene Emojis */}
          <div
            key={`${stage.id}-${slideIndex}`}
            className="relative z-10 flex flex-col items-center justify-center py-2 animate-pop-in"
          >
            <div className="flex items-center justify-center gap-4 sm:gap-6 flex-wrap">
              {current.sceneEmojis.map((emoji, idx) => (
                <span
                  key={`${emoji}-${idx}`}
                  className={`select-none drop-shadow-md ${
                    idx % 2 === 0 ? 'animate-float-slow' : 'animate-wiggle'
                  }`}
                  style={{
                    fontSize: current.sceneEmojis.length > 5 ? '2.25rem' : '3rem',
                    animationDelay: `${idx * 180}ms`,
                  }}
                >
                  {emoji}
                </span>
              ))}
            </div>

            {current.highlightEmoji && (
              <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-slate-700 text-xs font-extrabold shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  {childName ? `Aventura de ${childName}` : `Fase ${stage.id}: ${stage.title}`}
                </span>
                <span>{current.highlightEmoji}</span>
              </div>
            )}
          </div>
        </div>

        {/* Storybook Dialogue Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border-2 border-indigo-200 flex items-center justify-center text-3xl shrink-0 shadow-inner">
              {current.speakerEmoji}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold uppercase tracking-wide text-indigo-600">
                {current.speakerName}
              </div>
              <h3 className="font-display font-bold text-xl text-slate-800 leading-snug mt-0.5">
                {current.headline}
              </h3>
              <p className="text-sm sm:text-base font-semibold text-slate-600 leading-relaxed mt-1.5">
                {current.text}
              </p>
            </div>
          </div>

          {/* Progress Dots & Navigation */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" aria-label="Progresso da história">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundEngine.playPageTurn();
                    setSlideIndex(idx);
                  }}
                  aria-label={`Cena ${idx + 1} de ${slides.length}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIndex
                      ? 'w-7 bg-indigo-600'
                      : 'w-2.5 bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {slideIndex > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handlePrev}
                  icon={<ChevronLeft className="w-4 h-4" />}
                >
                  Voltar
                </Button>
              )}
              <Button
                variant={isLast ? 'success' : 'primary'}
                size="md"
                onClick={handleNext}
                icon={<ArrowRight className="w-4 h-4" />}
              >
                {isLast ? ctaLabel : 'Próximo'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
