
import { useEffect, useState } from "react";
import { Star, MessageSquare } from "lucide-react";
import { reviewApi } from "../../services/api/reviewApi";

function ManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReviews() {
      try {
        const response = await reviewApi.getAdminReviews();

        const companyReviews = (response?.companyReviews || []).map(
          (review) => ({ ...review, reviewType: "Company Review" })
        );

        const workerReviews = (response?.workerReviews || []).map(
          (review) => ({ ...review, reviewType: "Worker Review" })
        );

        setReviews([...companyReviews, ...workerReviews]);
      } catch (err) {
        setError(err.message || "Unable to load reviews.");
      } finally {
        setLoading(false);
      }
    }

    loadReviews();
  }, []);

  return (
    <main className="admin-manage-reviews">
      <header className="admin-page-header">
        <h1>
          <MessageSquare size={26} />
          Manage Reviews
        </h1>
        <p>View feedback submitted by WorkFlex users.</p>
      </header>

      {loading ? (
        <p>Loading reviews...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : reviews.length === 0 ? (
        <section className="admin-empty-state">
          <Star size={35} />
          <h2>No Reviews Available</h2>
          <p>No reviews have been submitted yet.</p>
        </section>
      ) : (
        <section className="admin-review-list">
          {reviews.map((review) => (
            <article
              className="admin-review-card"
              key={`${review.reviewType}-${review._id || review.id}`}
            >
              <div className="admin-review-heading">
                <h2>
                  {review.workerId?.name ||
                    review.workerId?.fullName ||
                    review.workerName ||
                    "User"}
                </h2>

                <span>
                  <Star size={16} />
                  {Number(review.rating || 0).toFixed(1)} / 5
                </span>
              </div>

              <p>{review.comment || "No comment provided."}</p>

              <small>{review.reviewType}</small>
              <br />
              <small>
                {review.createdAt
                  ? new Date(review.createdAt).toLocaleDateString()
                  : "Date unavailable"}
              </small>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default ManageReviews;
