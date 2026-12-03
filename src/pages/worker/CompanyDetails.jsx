
import { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  Star,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function CompanyDetails() {
  const [job, setJob] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const savedJob = localStorage.getItem("workflex_selected_job");

      if (savedJob) {
        setJob(JSON.parse(savedJob));
      } else {
        setError("Please open a job first to view company details.");
      }
    } catch (err) {
      console.error("Unable to load selected job:", err);
      setError("Unable to load the selected job. Please open it again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const employerId = job?.employerId || job?.employer;

    if (!employerId) {
      setReviews([]);
      return;
    }

    const controller = new AbortController();

    async function loadReviews() {
      setReviewsLoading(true);

      try {
        const response = await fetch(
          `${API_URL}/reviews/company/${employerId}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load company reviews.");
        }

        const data = await response.json();

        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Company reviews error:", err);
          setReviews([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setReviewsLoading(false);
        }
      }
    }

    loadReviews();

    return () => controller.abort();
  }, [job?.employerId, job?.employer]);

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <p>Loading company details...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <h1>Company details not found</h1>
          <p>{error || "Please open a job first."}</p>
        </div>
      </div>
    );
  }

  const companyName = job.company || "WorkFlex Employer";

  const validRatings = reviews
    .map((review) => Number(review.rating))
    .filter((rating) => Number.isFinite(rating) && rating >= 1 && rating <= 5);

  const averageRating =
    validRatings.length > 0
      ? (
          validRatings.reduce((total, rating) => total + rating, 0) /
          validRatings.length
        ).toFixed(1)
      : null;

  return (
    <div className="dashboard-page company-details-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Building2 size={15} />
              COMPANY DETAILS
            </span>

            <h1>{companyName}</h1>
            <p>Learn more about the company before applying.</p>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="job-details-top">
            <div className="job-company-icon">
              <Building2 size={28} />
            </div>

            <div>
              <h2>{companyName}</h2>
              <p>{job.companyType || "Company information"}</p>
            </div>
          </div>

          <div className="job-details-meta">
            <div>
              <MapPin size={18} />
              <span>{job.location || "Location not provided"}</span>
            </div>

            <div>
              <Star size={18} />
              <span>
                Rating: {averageRating ? `${averageRating} / 5` : "No ratings yet"}
              </span>
            </div>

            <div>
              <MessageSquare size={18} />
              <span>{reviews.length} review(s)</span>
            </div>
          </div>

          <div className="job-details-trust">
            <ShieldCheck size={24} />
            <div>
              <strong>Company Information</strong>
              <p>
                Read available worker feedback before deciding whether to apply.
                Reviews are based on submitted ratings and comments.
              </p>
            </div>
          </div>

          <div className="job-details-section company-reviews-section">
            <h3>Company Reviews</h3>

            {reviewsLoading ? (
              <p>Loading company reviews...</p>
            ) : reviews.length === 0 ? (
              <div className="company-review-empty">
                No reviews available yet.
              </div>
            ) : (
              reviews.map((review, index) => (
                <div
                  className="company-review-card"
                  key={review._id || review.id || index}
                >
                  <div className="company-review-rating">
                    <Star size={17} fill="#fbbf24" color="#f59e0b" />
                    <strong>{review.rating} / 5</strong>
                  </div>

                  <p className="company-review-comment">
                    {review.comment?.trim() || "No written comment."}
                  </p>

                  {review.createdAt && (
                    <small>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </small>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CompanyDetails;
