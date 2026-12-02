import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  totalRatings?: number;
  size?: number;
  showText?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  totalRatings,
  size = 15,
  showText = true,
}) => {
  return (
    <div className="flex items-center gap-1.5">
      {showText && (
        <span className="font-bold text-amber-500 text-sm">{rating > 0 ? rating.toFixed(1) : 'New'}</span>
      )}
      <div className="flex items-center text-amber-400">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rating >= star;
          const half = rating >= star - 0.5 && rating < star;
          return (
            <Star
              key={star}
              size={size}
              className={`${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : half
                  ? 'fill-amber-400/50 text-amber-400'
                  : 'text-slate-300'
              }`}
            />
          );
        })}
      </div>
      {totalRatings !== undefined && totalRatings > 0 && (
        <span className="text-xs text-slate-500">({totalRatings.toLocaleString()})</span>
      )}
    </div>
  );
};
