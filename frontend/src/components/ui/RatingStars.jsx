import React from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({ rating = 5, reviewsCount, interactive = false, onRatingChange, size = 'w-4 h-4' }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center space-x-1">
      <div className="flex items-center">
        {stars.map((star) => {
          const filled = interactive ? star <= rating : star <= Math.round(rating);
          return (
            <button
              key={star}
              type={interactive ? 'button' : undefined}
              disabled={!interactive}
              onClick={() => interactive && onRatingChange && onRatingChange(star)}
              className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} focus:outline-none`}
            >
              <Star
                className={`${size} ${
                  filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                }`}
              />
            </button>
          );
        })}
      </div>

      {!interactive && (
        <span className="text-xs font-semibold text-slate-700 ml-1">
          {Number(rating).toFixed(1)}
          {reviewsCount !== undefined && (
            <span className="text-slate-400 font-normal ml-0.5">({reviewsCount})</span>
          )}
        </span>
      )}
    </div>
  );
};

export default RatingStars;
