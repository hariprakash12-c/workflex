
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Star,
  CheckCircle,
  Circle,
  LoaderCircle,
  BriefcaseBusiness,
  User,
  MapPin,
  Phone,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function WorkerTrustPage() {
  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [completedJobs, setCompletedJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTrustData = async () => {
      try {
        setLoading(true);
        setError("");

        const currentUser = JSON.parse(
          localStorage.getItem("workflex_current_user") ||
          localStorage.getItem("workflex_user") ||
          "null"
        );

        const workerId = currentUser?._id || currentUser?.id;

        if (!workerId) {
          setError("Worker account not found. Please log in again.");
          return;
        }

        setUser(currentUser);

        const token = localStorage.getItem("workflex_token");

const authHeaders = {
  Authorization: `Bearer ${token}`,
};

const [reviewsResponse, completedResponse] =
  await Promise.all([
    fetch(`${API_URL}/worker-reviews/worker/${workerId}`, {
      headers: authHeaders,
    }),
    fetch(
      `${API_URL}/applications/worker/${workerId}/completed-count`,
      {
        headers: authHeaders,
      }
    ),
  ]);

const reviewsData = await reviewsResponse.json();
const completedData = await completedResponse.json();

        if (!reviewsResponse.ok) {
          throw new Error(
            reviewsData.message || "Could not load reviews."
          );
        }

        if (!completedResponse.ok) {
          throw new Error(
            completedData.message || "Could not load completed jobs."
          );
        }

        setReviews(
          Array.isArray(reviewsData) ? reviewsData : []
        );

        setCompletedJobs(
          Number(completedData.completedJobs || 0)
        );
      } catch (err) {
        setError(err.message || "Unable to load trust information.");
      } finally {
        setLoading(false);
      }
    };

    loadTrustData();
  }, []);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
          (total, review) =>
            total + Number(review.rating || 0),
          0
        ) / reviews.length
      : 0;

  const profileComplete = Boolean(
    user?.name &&
    (user?.gmail || user?.email) &&
    user?.phone &&
    user?.location
  );

  const score =
    (profileComplete ? 25 : 0) +
    (user?.phone ? 10 : 0) +
    Math.min(completedJobs * 10, 30) +
    (reviews.length > 0
      ? Math.round((averageRating / 5) * 35)
      : 0);

  const trustScore = Math.min(score, 100);

  const trustLevel =
    trustScore >= 80
      ? "Excellent Trust Level"
      : trustScore >= 60
      ? "Good Trust Level"
      : trustScore >= 40
      ? "Growing Trust Level"
      : "Building Your Trust";

  const factors = [
    {
      title: "Profile Information",
      description: "Add your name, email, phone number and location.",
      completed: profileComplete,
      icon: User,
    },
    {
      title: "Phone Number Added",
      description: "A phone number is available in your profile.",
      completed: Boolean(user?.phone),
      icon: Phone,
    },
    {
      title: "Completed Work",
      description: `${completedJobs} completed job(s) recorded.`,
      completed: completedJobs > 0,
      icon: BriefcaseBusiness,
    },
    {
      title: "Company Ratings",
      description:
        reviews.length > 0
          ? `You have received ${reviews.length} review(s).`
          : "Complete jobs to receive company reviews.",
      completed: reviews.length > 0,
      icon: Star,
    },
    {
      title: "Location Added",
      description: "Your work location is available in your profile.",
      completed: Boolean(user?.location),
      icon: MapPin,
    },
  ];

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <div className="empty-state">
            <LoaderCircle size={25} className="spin" />
            <p>Loading your trust score...</p>
          </div>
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

            <h1>My Trust Score</h1>
            <p>
              Build trust through your profile, completed work and
              company feedback.
            </p>
          </div>
        </div>

        {error && (
          <div className="empty-state">
            <p>{error}</p>
          </div>
        )}

        <div className="dashboard-section trust-main-card">
          <div className="trust-score-circle">
            <ShieldCheck size={32} />
            <strong>{trustScore}</strong>
            <span>Trust Score</span>
          </div>

          <div className="trust-details">
            <h2>{trustLevel}</h2>

            <p>
              Your score is calculated from your profile information,
              completed jobs and company ratings.
            </p>

            <div className="trust-rating">
              <Star size={18} fill="currentColor" />
              <strong>{averageRating.toFixed(1)}</strong>
              <span>
                Average Rating ({reviews.length} review
                {reviews.length === 1 ? "" : "s"})
              </span>
            </div>

            <p>
              Completed Jobs: <strong>{completedJobs}</strong>
            </p>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Trust Factors</h2>
              <p>
                Complete these activities to improve your trust score.
              </p>
            </div>
          </div>

          <div className="trust-factor-list">
            {factors.map((factor) => {
              const FactorIcon = factor.icon;

              return (
                <div className="trust-factor" key={factor.title}>
                  {factor.completed ? (
                    <CheckCircle size={20} />
                  ) : (
                    <Circle size={20} />
                  )}

                  <div>
                    <strong>{factor.title}</strong>
                    <p>{factor.description}</p>
                  </div>

                  <FactorIcon size={19} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkerTrustPage;
