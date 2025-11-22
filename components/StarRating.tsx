import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  onRate: (rating: number) => void;
}

export const StarRating: React.FC<StarRatingProps> = ({ onRate }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleClick = (value: number) => {
    setRating(value);
    onRate(value);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000); // Reset submitted status after 3s to allow re-rating or just hide message
  };

  return (
    <div className="flex flex-col items-center gap-1 p-2 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 shadow-lg">
      <span className="text-xs font-medium text-white/80 uppercase tracking-wider">Feedback</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            className="focus:outline-none transition-transform transform hover:scale-110"
            onClick={() => handleClick(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            <Star
              size={20}
              className={`${
                star <= (hover || rating)
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-400'
              } transition-colors duration-200`}
            />
          </button>
        ))}
      </div>
      {submitted && <span className="text-[10px] text-green-300 animate-pulse">Obrigado!</span>}
    </div>
  );
};