
import { useEffect, useState } from "react";
import { Star, User, MessageSquare, LoaderCircle } from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function EmployerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const currentUser = JSON.parse(
          localStorage.getItem("workflex_current_user") || "null"
        );

        const employerId = currentUser?._id || currentUser?.id;

        if (!employerId) {
          setError("Company account not found. Please log in again.");
          return;
        }

        const response = await fetch(
          `${API_URL}/reviews/employer/${employerId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load company reviews.");
        }

        setReviews(Array.isArray(data) ? data : data.reviews || []);
      } catch (err) {
        console.error("Load company reviews error:", err);
        setError(err.message || "Could not load reviews.");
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
            (total, review) => total + Number(review.rating || 0),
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
              COMPANY REVIEWS
            </span>

            <h1>Company Reviews</h1>
            <p>See what workers say about your company.</p>
          </div>
        </div>

        <div className="dashboard-section review-summary">
          <div className="review-score">
            <Star size={28} />
            <strong>{averageRating}</strong>
            <span>Overall Rating</span>
          </div>

          <div className="review-count">
            <MessageSquare size={24} />
            <strong>{reviews.length}</strong>
            <span>Total Reviews</span>
          </div>
        </div>

        <div className="dashboard-section">
          {loading ? (
            <p>
              <LoaderCircle size={17} /> Loading company reviews...
            </p>
          ) : error ? (
            <p>{error}</p>
          ) : reviews.length === 0 ? (
            <p>
              No reviews received yet. Workers can review your company after
              completing a job.
            </p>
          ) : (
            reviews.map((review) => {
              const worker =
                review.workerId && typeof review.workerId === "object"
                  ? review.workerId
                  : {};

              const workerName =
                worker.name ||
                worker.fullName ||
                worker.gmail ||
                worker.email ||
                "Worker";

              const reviewId = review._id || review.id;

              return (
                <div className="review-card" key={reviewId}>
                  <div className="review-avatar">
                    <User size={20} />
                  </div>

                  <div className="review-content">
                    <div className="review-top">
                      <div>
                        <h3>{workerName}</h3>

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
                          ? new Date(review.createdAt).toLocaleDateString()
                          : ""}
                      </span>
                    </div>

                    <p>{review.comment || "No written comment."}</p>

                    {review.jobId?.title && (
                      <small>Job: {review.jobId.title}</small>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default EmployerReviewsPage;
