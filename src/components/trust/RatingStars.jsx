
import { Star } from "lucide-react";

function RatingStars({
  rating = 0,
  maxRating = 5,
  size = 18,
  showValue = false,
}) {
  const numericRating = Number(rating);
  const safeRating = Number.isFinite(numericRating)
    ? Math.min(maxRating, Math.max(0, numericRating))
    : 0;

  return (
    <div
      className="rating-stars"
      role="img"
      aria-label={`${safeRating.toFixed(1)} out of ${maxRating} stars`}
    >
      <div className="rating-stars-icons">
        {Array.from({ length: maxRating }, (_, index) => {
          const filled = index < Math.round(safeRating);

          return (
            <Star
              key={index}
              size={size}
              fill={filled ? "currentColor" : "none"}
              className={filled ? "star-filled" : "star-empty"}
            />
          );
        })}
      </div>

      {showValue && (
        <span className="rating-stars-value">
          {safeRating.toFixed(1)}/{maxRating}
        </span>
      )}
    </div>
  );
}

export default RatingStars;
