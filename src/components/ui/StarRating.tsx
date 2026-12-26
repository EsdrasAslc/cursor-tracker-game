import { Star } from 'lucide-react';

interface StarRatingProps {
  stars: number; // 0..3
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

const SIZES = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-9 h-9',
};

export function StarRating({ stars, max = 3, size = 'md', animate = false }: StarRatingProps) {
  return (
    <div className="inline-flex items-center gap-1" aria-label={`${stars} de ${max} estrelas`}>
      {Array.from({ length: max }).map((_, idx) => {
        const filled = idx < stars;
        return (
          <Star
            key={idx}
            className={`${SIZES[size]} transition-transform duration-300 ${
              filled
                ? 'fill-amber-400 text-amber-500 drop-shadow-sm'
                : 'fill-slate-100 text-slate-300'
            } ${animate && filled ? 'animate-pop-in' : ''}`}
            style={animate ? { animationDelay: `${idx * 120}ms` } : undefined}
          />
        );
      })}
    </div>
  );
}
