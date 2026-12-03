
import { Star, MessageSquare, User } from "lucide-react";

function EmployerReviews({ reviews = [] }) {
  const safeReviews = Array.isArray(reviews) ? reviews : [];

  if (safeReviews.length === 0) {
    return (
      <section className="employer-reviews">
        <h2>
          <MessageSquare size={21} />
          Worker Reviews
        </h2>
        <p>No reviews received yet.</p>
      </section>
    );
  }

  return (
    <section className="employer-reviews">
      <h2>
        <MessageSquare size={21} />
        Worker Reviews
      </h2>

      <div className="employer-reviews-list">
        {safeReviews.map((review, index) => {
          const rating = Math.min(
            5,
            Math.max(0, Number(review.rating) || 0)
          );

          return (
            <article
              className="employer-review-card"
              key={review._id || review.id || index}
            >
              <div className="employer-review-header">
                <div className="employer-review-user">
                  <User size={19} />
                  <strong>
                    {review.workerName ||
                      review.userName ||
                      review.name ||
                      "Worker"}
                  </strong>
                </div>

                <div className="employer-review-rating">
                  <Star size={16} />
                  <strong>{rating.toFixed(1)} / 5</strong>
                </div>
              </div>

              <p className="employer-review-comment">
                {review.comment || review.feedback || "No comment provided."}
              </p>

              <span className="employer-review-date">
                {review.createdAt
                  ? new Date(review.createdAt).toLocaleDateString()
                  : ""}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default EmployerReviews;
