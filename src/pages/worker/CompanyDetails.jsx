
import { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  Star,
  ShieldCheck,
  MessageSquare,
  Mail,
  Phone,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function CompanyDetails() {
  const [job, setJob] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [error, setError] = useState("");

  // Load selected job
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

  // Load company profile
  useEffect(() => {
    const employerId = job?.employerId || job?.employer;

    if (!employerId) {
      setCompany(null);
      return;
    }

    async function loadCompany() {
      try {
        const response = await fetch(`${API_URL}/users/${employerId}`);

        if (!response.ok) {
          throw new Error("Unable to load company details.");
        }

        const data = await response.json();
        setCompany(data);
      } catch (err) {
        console.error("Company details error:", err);
        setCompany(null);
      }
    }

    loadCompany();
  }, [job?.employerId, job?.employer]);

  // Load company reviews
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

  const companyType =
    company?.companyType || job.companyType || "Company information";

  return (
    <div className="dashboard-page company-details-page">
      <div className="dashboard-container">

        {/* Page Header */}
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Building2 size={15} />
              COMPANY DETAILS
            </span>

            <h1>{companyName}</h1>

            <p>
              Learn more about the company before applying.
            </p>
          </div>
        </div>

        <div className="dashboard-section">

          {/* Company Profile */}
          <div className="job-details-top">
            <div className="job-company-icon">
              {company?.companyPhoto?.url ? (
                <img
                  src={company.companyPhoto.url}
                  alt="Company profile"
                  className="company-profile-photo"
                />
              ) : (
                <Building2 size={28} />
              )}
            </div>

            <div className="company-heading-info">
              <h2>{companyName}</h2>
              <p>{companyType}</p>
            </div>
          </div>

          {/* Company Information Cards */}
          <div className="company-info-grid">

            <div className="company-info-item">
              <div className="company-info-icon">
                <MapPin size={20} />
              </div>

              <div className="company-info-content">
                <span>Company Location</span>
                <strong>
  {company?.location || job.location || "Not provided"}
</strong>

{(company?.location || job.location) && (
  <button
    type="button"
    className="view-location-btn"
    onClick={() => {
      const location = company?.location || job.location;

      window.open(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`,
        "_blank",
        "noopener,noreferrer"
      );
    }}
  >
    <MapPin size={15} />
    View Location on Map
  </button>
)}
              </div>
            </div>

            <div className="company-info-item">
              <div className="company-info-icon">
                <Building2 size={20} />
              </div>

              <div className="company-info-content">
                <span>Company Type</span>
                <strong>{companyType}</strong>
              </div>
            </div>

            <div className="company-info-item">
              <div className="company-info-icon">
                <Mail size={20} />
              </div>

              <div className="company-info-content">
                <span>Email Address</span>
                <strong>
                  {company?.gmail || company?.email || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="company-info-item">
              <div className="company-info-icon">
                <Phone size={20} />
              </div>

              <div className="company-info-content">
                <span>Contact Number</span>
                <strong>
                  {company?.phone || "Not provided"}
                </strong>
              </div>
            </div>

            <div className="company-info-item">
              <div className="company-info-icon">
                <Star size={20} />
              </div>

              <div className="company-info-content">
                <span>Company Rating</span>
                <strong>
                  {averageRating
                    ? `${averageRating} / 5`
                    : "No ratings yet"}
                </strong>
              </div>
            </div>

            <div className="company-info-item">
              <div className="company-info-icon">
                <MessageSquare size={20} />
              </div>

              <div className="company-info-content">
                <span>Total Reviews</span>
                <strong>{reviews.length} review(s)</strong>
              </div>
            </div>

          </div>


          {/* Workplace Photos */}
          {company?.workplacePhotos?.length > 0 && (
            <div className="company-workplace-photos">
              <h3>Workplace Photos</h3>

              <p className="company-section-description">
                Take a look at the company's workplace.
              </p>

              <div className="workplace-photos-grid">
                {company.workplacePhotos.map((photo, index) => (
                  <img
                    key={photo._id || index}
                    src={photo.url}
                    alt={`Workplace ${index + 1}`}
                    className="workplace-photo"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Company Trust Information */}
          <div className="job-details-trust">
            <ShieldCheck size={24} />

            <div>
              <strong>Company Information</strong>

              <p>
                Read available worker feedback before deciding whether to
                apply. Reviews are based on submitted ratings and comments.
              </p>
            </div>
          </div>

          {/* Company Reviews */}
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
                    <Star
                      size={17}
                      fill="#fbbf24"
                      color="#f59e0b"
                    />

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
