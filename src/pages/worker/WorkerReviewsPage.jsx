
import { useEffect, useState } from "react";
import { Star, User, MessageSquare, LoaderCircle } from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function WorkerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReviews = async () => {
      try {
        setLoading(true);
        setError("");

        const currentUser = JSON.parse(
          localStorage.getItem("workflex_current_user") ||
          localStorage.getItem("workflex_user") ||
          "null"
        );

        const workerId =
          currentUser?._id ||
          currentUser?.id;

        if (!workerId) {
          setError("Worker account details not found. Please log in again.");
          return;
        }

        const response = await fetch(
          `${API_URL}/worker-reviews/worker/${workerId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load your reviews."
          );
        }

        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Unable to load reviews.");
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, []);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) =>
              total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Star size={15} />
              MY REVIEWS
            </span>

            <h1>My Reviews</h1>

            <p>
              See ratings and feedback companies have given you.
            </p>
          </div>
        </div>

        <div className="dashboard-section review-summary">
          <div className="review-score">
            <Star size={28} />

            <strong>{averageRating}</strong>

            <span>Average Rating Received</span>
          </div>

          <div className="review-count">
            <MessageSquare size={24} />

            <strong>{reviews.length}</strong>

            <span>Total Reviews Received</span>
          </div>
        </div>

        <div className="dashboard-section">
          <h2>Company Feedback</h2>

          {loading ? (
            <div className="review-loading">
              <LoaderCircle size={22} className="spin" />
              <p>Loading your reviews...</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <p>{error}</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="empty-state">
              <MessageSquare size={35} />
              <h3>No Reviews Yet</h3>
              <p>
                You haven't received any company reviews yet.
                Reviews will appear here after companies rate your
                completed work.
              </p>
            </div>
          ) : (
            reviews.map((review) => (
              <div
                className="review-card"
                key={review._id || review.id}
              >
                <div className="review-avatar">
                  <User size={20} />
                </div>

                <div className="review-content">
                  <div className="review-top">
                    <div>
                      <h3>
                        {review.company ||
                          review.employerId?.company ||
                          review.employerId?.name ||
                          "Company"}
                      </h3>

                      <div className="review-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={15}
                            fill={
                              star <= Number(review.rating)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <span>
                      {review.createdAt
                        ? new Date(
                            review.createdAt
                          ).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  <p>
                    {review.comment || "No written comment."}
                  </p>

                  {review.jobId?.title && (
                    <small>
                      Job: {review.jobId.title}
                    </small>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default WorkerReviewsPage;
