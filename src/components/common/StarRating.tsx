import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxStars = 5,
  size = 16,
  interactive = false,
  onRatingChange,
}) => (
  <div
    className="flex items-center gap-0.5"
    role={interactive ? 'radiogroup' : 'img'}
    aria-label={interactive ? 'Rating' : `Rated ${rating} out of ${maxStars}`}
  >
    {Array.from({ length: maxStars }).map((_, idx) => {
      const starValue = idx + 1;
      const isFilled = starValue <= Math.round(rating);
      const icon = (
        <Star
          size={size}
          aria-hidden="true"
          className={isFilled ? 'fill-star-400 text-star-400' : 'fill-ink-200 text-ink-200'}
        />
      );
      return interactive ? (
        <button
          key={idx}
          type="button"
          role="radio"
          aria-checked={starValue === Math.round(rating)}
          aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
          onClick={() => onRatingChange?.(starValue)}
          className="rounded transition-transform duration-150 ease-out active:scale-90"
        >
          {icon}
        </button>
      ) : (
        <span key={idx}>{icon}</span>
      );
    })}
  </div>
);
