
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getWorkerReviews } from "../../services/api/reviewApi";

function Ratings() {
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
          setError("Unable to load ratings right now.");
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

  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
          (total, review) => total + (Number(review.rating) || 0),
          0
        ) / reviews.length
      : 0;

  return (
    <main className="trust-ratings-page">
      <header className="trust-page-header">
        <h1>
          <Star size={27} />
          Ratings
        </h1>
        <p>View ratings and feedback from completed work.</p>
      </header>

      {loading ? (
        <p>Loading ratings...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <>
          <section className="trust-rating-summary">
            <Star size={28} />
            <strong>{averageRating.toFixed(1)} / 5</strong>
            <span>Average rating from {reviews.length} reviews</span>
          </section>

          {reviews.length === 0 ? (
            <p>No ratings available yet.</p>
          ) : (
            <section className="trust-rating-list">
              {reviews.map((review, index) => (
                <article
                  className="trust-rating-card"
                  key={review._id || review.id || index}
                >
                  <div>
                    <h2>
                      {review.workerName ||
                        review.company ||
                        review.userName ||
                        "WorkFlex User"}
                    </h2>

                    <span>
                      <Star size={16} />
                      {(Number(review.rating) || 0).toFixed(1)} / 5
                    </span>
                  </div>

                  <p>{review.comment || "No comment provided."}</p>

                  <small>
                    {review.createdAt
                      ? new Date(review.createdAt).toLocaleDateString()
                      : ""}
                  </small>
                </article>
              ))}
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default Ratings;
