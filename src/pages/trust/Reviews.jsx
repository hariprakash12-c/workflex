
import { useEffect, useState } from "react";
import { MessageSquare, Star } from "lucide-react";
import { getWorkerReviews } from "../../services/api/reviewApi";

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadReviews() {
      try {
        const response = await getWorkerReviews();

        const reviewList = Array.isArray(response)
          ? response
          : response?.reviews || response?.data || [];

        if (active) setReviews(reviewList);
      } catch {
        if (active) {
          setError("Unable to load reviews.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReviews();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="trust-reviews-page">
      <header className="trust-page-header">
        <h1>
          <MessageSquare size={26} />
          Reviews
        </h1>
        <p>Read feedback shared by WorkFlex users.</p>
      </header>

      {loading ? (
        <p>Loading reviews...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : reviews.length === 0 ? (
        <section className="trust-empty-state">
          <MessageSquare size={35} />
          <h2>No Reviews Yet</h2>
          <p>Reviews will appear here when users share their feedback.</p>
        </section>
      ) : (
        <section className="trust-review-list">
          {reviews.map((review, index) => (
            <article
              className="trust-review-card"
              key={review._id || review.id || index}
            >
              <div className="trust-review-heading">
                <div>
                  <h2>
                    {review.workerName ||
                      review.company ||
                      review.userName ||
                      "WorkFlex User"}
                  </h2>
                  <span>
                    {review.createdAt
                      ? new Date(review.createdAt).toLocaleDateString()
                      : "Date not available"}
                  </span>
                </div>

                <div className="trust-review-rating">
                  <Star size={17} />
                  {Number(review.rating || 0).toFixed(1)} / 5
                </div>
              </div>

              <p>{review.comment || "No written feedback provided."}</p>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Reviews;
