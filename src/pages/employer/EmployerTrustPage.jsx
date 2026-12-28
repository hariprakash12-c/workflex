
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Star,
  CheckCircle,
  MapPin,
  IndianRupee,
  User,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function EmployerTrustPage() {
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    const loadTrustData = async () => {
      try {
        const currentUser = JSON.parse(
          localStorage.getItem("workflex_current_user") || "null"
        );

        if (!currentUser) return;

        setCompany(currentUser);

        const employerId = currentUser._id || currentUser.id;

        if (!employerId) return;

        const [reviewResponse, jobResponse] = await Promise.all([
          fetch(`${API_URL}/reviews/employer/${employerId}`),
          fetch(`${API_URL}/employer/jobs/${employerId}`),
        ]);

        if (reviewResponse.ok) {
          const reviewData = await reviewResponse.json();
          setReviews(
            Array.isArray(reviewData)
              ? reviewData
              : reviewData.reviews || []
          );
        }

        if (jobResponse.ok) {
          const jobData = await jobResponse.json();
          setJobs(
            Array.isArray(jobData)
              ? jobData
              : jobData.jobs || []
          );
        }
      } catch (error) {
        console.error("Trust information error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadTrustData();
  }, []);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
          (total, review) => total + Number(review.rating || 0),
          0
        ) / reviews.length
      : 0;

  const hasCompanyName = Boolean(
    company?.companyName || company?.name
  );

  const hasWorkplaceLocation = Boolean(
    company?.location ||
    company?.workplaceLocation
  );

  const hasGoodRating = reviews.length > 0 && averageRating >= 4;

  const salaryTransparentJobs = jobs.filter(
    (job) =>
      Number(job.minSalary) > 0 &&
      Number(job.maxSalary) >= Number(job.minSalary)
  ).length;

  const salaryTransparency =
    jobs.length > 0
      ? Math.round((salaryTransparentJobs / jobs.length) * 100)
      : 0;

  const profilePoints = hasCompanyName ? 25 : 0;
  const locationPoints = hasWorkplaceLocation ? 25 : 0;
  const ratingPoints =
    reviews.length > 0
      ? Math.round((averageRating / 5) * 25)
      : 0;
  const salaryPoints = Math.round((salaryTransparency / 100) * 25);

  const trustScore =
    profilePoints +
    locationPoints +
    ratingPoints +
    salaryPoints;

  const trustLevel =
    trustScore >= 80
      ? "Excellent Trust Level"
      : trustScore >= 60
      ? "Good Trust Level"
      : trustScore >= 40
      ? "Developing Trust Level"
      : "Trust Profile Needs Improvement";

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <h2>Loading trust information...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <ShieldCheck size={15} />
              TRUST CENTER
            </span>

            <h1>Company Trust Score</h1>
            <p>
              Build worker confidence through complete company information,
              positive ratings and transparent salaries.
            </p>
          </div>
        </div>

        <div className="dashboard-section trust-main-card">
          <div
  className="trust-score-circle"
  style={{ "--trust-progress": trustScore }}
>
            <ShieldCheck size={32} />
            <strong>{trustScore}</strong>
            <span>Trust Score / 100</span>
          </div>

          <div className="trust-details">
            <h2>{trustLevel}</h2>

            <p>
              Your score is calculated from your company profile,
              workplace location, worker reviews and salary transparency.
            </p>

            <div className="trust-rating">
              <Star size={18} fill="currentColor" />
              <strong>
                {reviews.length > 0 ? averageRating.toFixed(1) : "N/A"}
              </strong>
              <span>
                Average Rating ({reviews.length} reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Trust Factors</h2>
              <p>
                Complete these factors to improve your company's trust score.
              </p>
            </div>
          </div>

          <div className="trust-factor-list">
            <div className="trust-factor">
              {hasCompanyName ? (
                <CheckCircle size={20} />
              ) : (
                <User size={20} />
              )}

              <div>
                <strong>Company Profile</strong>
                <p>
                  {hasCompanyName
                    ? "Company name is available in your profile."
                    : "Add your company name to your profile."}
                </p>
                <small>{profilePoints}/25 points</small>
              </div>
            </div>

            <div className="trust-factor">
              {hasWorkplaceLocation ? (
                <CheckCircle size={20} />
              ) : (
                <MapPin size={20} />
              )}

              <div>
                <strong>Workplace Location</strong>
                <p>
                  {hasWorkplaceLocation
                    ? "Your workplace location has been added."
                    : "Add your workplace location in Workplace Details."}
                </p>
                <small>{locationPoints}/25 points</small>
              </div>
            </div>

            <div className="trust-factor">
              {hasGoodRating ? (
                <CheckCircle size={20} />
              ) : (
                <Star size={20} />
              )}

              <div>
                <strong>Worker Ratings</strong>
                <p>
                  {reviews.length > 0
                    ? `${averageRating.toFixed(1)} average rating from ${reviews.length} worker reviews.`
                    : "Receive worker reviews after completed jobs."}
                </p>
                <small>{ratingPoints}/25 points</small>
              </div>
            </div>

            <div className="trust-factor">
              {salaryTransparency === 100 && jobs.length > 0 ? (
                <CheckCircle size={20} />
              ) : (
                <IndianRupee size={20} />
              )}

              <div>
                <strong>Salary Transparency</strong>
                <p>
                  {jobs.length > 0
                    ? `${salaryTransparentJobs} of ${jobs.length} jobs have valid salary ranges.`
                    : "Post jobs with clear salary information."}
                </p>
                <small>{salaryPoints}/25 points</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployerTrustPage;
