
import { Calendar, User } from "lucide-react";
import RatingStars from "./RatingStars";

function ReviewCard({ review }) {
  if (!review) return null;

  const reviewerName =
    review.workerName ||
    review.reviewerName ||
    review.workerId?.name ||
    review.reviewerId?.name ||
    "Anonymous";

  const rating = Number(review.rating) || 0;

  const reviewDate = review.createdAt || review.date;

  const formattedDate = reviewDate
    ? new Date(reviewDate).toLocaleDateString("en-IN")
    : "Date not available";

  return (
    <article className="review-card">
      <div className="review-card-header">
        <div className="review-reviewer">
          <div className="review-avatar">
            <User size={20} />
          </div>

          <div>
            <h3>{reviewerName}</h3>
            <span>
              <Calendar size={13} />
              {formattedDate}
            </span>
          </div>
        </div>

        <RatingStars rating={rating} showValue />
      </div>

      {review.company && (
        <p className="review-company">{review.company}</p>
      )}

      <p className="review-comment">
        {review.comment || review.feedback || "No written feedback provided."}
      </p>

      {review.workQuality !== undefined && (
        <div className="review-detail-rating">
          <span>Work quality</span>
          <RatingStars rating={review.workQuality} size={14} />
        </div>
      )}
    </article>
  );
}

export default ReviewCard;
