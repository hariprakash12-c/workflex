
import { MessageSquare } from "lucide-react";
import ReviewCard from "../trust/ReviewCard";

function WorkerReviews({ reviews = [], loading = false }) {
  if (loading) {
    return <p>Loading your reviews...</p>;
  }

  if (!reviews.length) {
    return (
      <div className="worker-reviews-empty">
        <MessageSquare size={30} />
        <h3>No reviews yet</h3>
        <p>Reviews from employers will appear here after completed jobs.</p>
      </div>
    );
  }

  const totalRating = reviews.reduce(
    (total, review) => total + (Number(review.rating) || 0),
    0
  );

  const averageRating = totalRating / reviews.length;

  return (
    <section className="worker-reviews">
      <div className="worker-reviews-header">
        <div>
          <h3>My Reviews</h3>
          <p>Feedback received from employers</p>
        </div>

        <div className="worker-reviews-average">
          <strong>{averageRating.toFixed(1)}</strong>
          <span>Average rating</span>
          <small>{reviews.length} review(s)</small>
        </div>
      </div>

      <div className="worker-reviews-list">
        {reviews.map((review, index) => (
          <ReviewCard
            key={review._id || review.id || index}
            review={review}
          />
        ))}
      </div>
    </section>
  );
}

export default WorkerReviews;
