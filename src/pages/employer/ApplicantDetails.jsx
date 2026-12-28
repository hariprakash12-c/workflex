
import { useEffect, useState } from "react";
import {
  User,
  Star,
  ShieldCheck,
  MapPin,
  BriefcaseBusiness,
  Mail,
  Phone,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function getSavedApplication() {
  try {
    return JSON.parse(
      localStorage.getItem("workflex_selected_application") || "null"
    );
  } catch {
    return null;
  }
}

function getId(value) {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || value.workerId || value.jobId || value.employerId || "");
  }
  return String(value);
}

function ApplicantDetails() {
  const [application, setApplication] = useState(null);
  const [worker, setWorker] = useState(null);
  const [workerReviews, setWorkerReviews] = useState([]);
  const [reviewError, setReviewError] = useState("");
  const [completedJobs, setCompletedJobs] = useState(0);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadApplicant = async () => {
      try {
        const savedApplication = getSavedApplication();

        if (!savedApplication) {
          setApplication(null);
          return;
        }

        setApplication(savedApplication);

        const workerId = getId(savedApplication.workerId);

        if (
          savedApplication.workerId &&
          typeof savedApplication.workerId === "object"
        ) {
          setWorker(savedApplication.workerId);
        } else if (workerId) {
          try {
            const response = await fetch(`${API_URL}/users/${workerId}`);

            if (response.ok) {
              const data = await response.json();
              setWorker(data.user || data);
            }
          } catch (error) {
            console.error("Could not load worker profile:", error);
          }
        }

        if (workerId) {
          try {
          const response = await fetch(
  `${API_URL}/applications/worker/${workerId}/completed-count`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);

            if (response.ok) {
              const data = await response.json();

              setCompletedJobs(Number(data.completedJobs || 0));
            }
          } catch (error) {
            console.error("Could not load completed jobs:", error);
          }

          try {
            const response = await fetch(
              `${API_URL}/worker-reviews/worker/${workerId}`
            );
            const data = await response.json();

            if (!response.ok) {
              throw new Error(data.message || "Could not load worker reviews.");
            }

            setWorkerReviews(Array.isArray(data) ? data : []);
          } catch (error) {
            console.error("Could not load worker reviews:", error);
            setReviewError(error.message || "Could not load worker reviews.");
          }
        }
      } catch (error) {
        console.error("Applicant details error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadApplicant();
  }, []);

  const workerId = getId(application?.workerId);

  const workerName =
    worker?.name ||
    worker?.fullName ||
    application?.workerName ||
    application?.applicantName ||
    "Worker";

  const workerGmail =
    worker?.gmail ||
    worker?.email ||
    application?.workerEmail ||
    application?.applicantGmail ||
    "";

  const workerSkills = Array.isArray(worker?.skills)
    ? worker.skills.join(", ")
    : worker?.skills || "Skills not provided";

  const selectedWorkerReviews = workerReviews;

  const averageWorkerRating =
    selectedWorkerReviews.length > 0
      ? (
          selectedWorkerReviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / selectedWorkerReviews.length
        ).toFixed(1)
      : "N/A";

  const phonePoints = worker?.phoneVerified === true ? 20 : 0;

  const reviewPoints =
    selectedWorkerReviews.length > 0
      ? Math.round(
          (Number(averageWorkerRating) / 5) * 50
        )
      : 0;

  const completedJobPoints = Math.min(completedJobs * 10, 30);
  const trustScore = phonePoints + reviewPoints + completedJobPoints;

  const existingReview = workerReviews.find((review) => (
    getId(review.jobId) === getId(application?.jobId) &&
    getId(review.workerId) === workerId &&
    getId(review.employerId) === getId(application?.employerId)
  ));

  const submitReview = async () => {
    let currentUser;

    try {
      currentUser = JSON.parse(
        localStorage.getItem("workflex_current_user") || "null"
      );
    } catch {
      currentUser = null;
    }

    if (!currentUser) {
      alert("Please log in as a company.");
      return;
    }

    const applicationEmployerId = getId(application?.employerId);
    const currentEmployerId = getId(currentUser._id || currentUser.id);

    if (
      !applicationEmployerId ||
      !currentEmployerId ||
      applicationEmployerId !== currentEmployerId
    ) {
      alert("Only the company that posted this job can rate this worker.");
      return;
    }

    if (application?.status !== "Completed") {
      alert("You can rate a worker only after the job is completed.");
      return;
    }

    if (!rating) {
      alert("Please select a star rating.");
      return;
    }

    if (!comment.trim()) {
      alert("Please write a review.");
      return;
    }

    const alreadyReviewed = workerReviews.some((review) => (
      getId(review.jobId) === getId(application?.jobId) &&
      getId(review.workerId) === workerId &&
      getId(review.employerId) === currentEmployerId
    ));

    if (alreadyReviewed) {
      alert("You have already reviewed this worker for this job.");
      return;
    }

    try {

      const response = await fetch(`${API_URL}/worker-reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
       body: JSON.stringify({
  applicationId: getId(application?._id),
  employerId: currentEmployerId,
  workerId,
  rating,
  comment,
}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit worker review.");
      }

      setWorkerReviews((previous) => [data.review, ...previous]);
      setRating(0);
      setComment("");
      alert("Worker review submitted successfully!");
    } catch (error) {
      console.error("Worker review submission error:", error);
      alert(error.message || "Unable to submit worker review.");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <h2>Loading applicant details...</h2>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <h1>No applicant selected</h1>
          <p>Please return to Applicants and select View Details.</p>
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
              <User size={15} />
              APPLICANT DETAILS
            </span>
            <h1>Applicant Profile</h1>
            <p>Review the worker's application and trust information.</p>
          </div>
        </div>

        <div className="profile-layout">
          <div className="dashboard-section profile-main-card">
            <div className="profile-avatar">
  {(
    typeof worker?.profilePhoto === "string"
      ? worker.profilePhoto
      : worker?.profilePhoto?.url
  ) ? (
    <img
      src={
        typeof worker.profilePhoto === "string"
          ? worker.profilePhoto
          : worker.profilePhoto.url
      }
      alt="Worker profile"
    />
  ) : (
    <User size={42} />
  )}
</div>

            <h2>{workerName}</h2>

            <p className="profile-role">{workerSkills}</p>

            <div className="profile-location">
  <MapPin size={16} />
  {worker?.location || "Location not provided"}
</div>

{worker?.location && (
  <button
    type="button"
    className="view-location-btn"
    onClick={() => {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          worker.location
        )}`,
        "_blank",
        "noopener,noreferrer"
      );
    }}
  >
    <MapPin size={16} />
    View Worker Location on Map
  </button>
)}

            <div className="profile-rating">
              <Star size={17} />
              <strong>{averageWorkerRating}</strong>
              <span>Worker Rating</span>
            </div>
          </div>

          <div className="dashboard-section">
            <h2>Trust Information</h2>

            <div className="profile-trust-card">
              <ShieldCheck size={28} />
              <div>
                <strong>
                  {selectedWorkerReviews.length === 0 && completedJobs === 0
                    ? "New Worker — Not Enough Data"
                    : `Trust Score: ${trustScore}/100`}
                </strong>
                <p>Based on completed jobs, reviews and phone verification</p>
              </div>
            </div>

            <p>
              Completed Jobs: <strong>{completedJobs}</strong>
            </p>
          </div>
        </div>

        <div className="dashboard-section">
          <h2>Application Details</h2>

          <div className="applicant-detail-list">
            <div className="applicant-detail-item">
              <BriefcaseBusiness size={19} />
              <div>
                <strong>Applied For</strong>
                <span>
                  {application.jobTitle ||
                    application.jobId?.title ||
                    "Job details not available"}
                </span>
              </div>
            </div>

            <div className="applicant-detail-item">
              <Mail size={19} />
              <div>
                <strong>Worker Gmail</strong>
                <span>{workerGmail || "Not available"}</span>
              </div>
            </div>

            <div className="applicant-detail-item">
              <Phone size={19} />
              <div>
                <strong>Worker Phone</strong>
                <span>{worker?.phone || "Not available"}</span>
              </div>
            </div>

            <div className="applicant-detail-item">
              <ShieldCheck size={19} />
              <div>
                <strong>Application Status</strong>
                <span>{application.status || "Pending"}</span>
              </div>
            </div>
          </div>
        </div>

        {application.status === "Completed" && (
          <div className="dashboard-section worker-review-card">
            <h2>Rate Worker</h2>
            <p>
              Rate the worker's attendance, punctuality, behavior and work
              quality.
            </p>

            {reviewError && (
              <p role="alert">
                Unable to load existing worker reviews: {reviewError}
              </p>
            )}

            {existingReview ? (
              <div>
                <p>You have already reviewed this worker for this job.</p>

                <div style={{ fontSize: "26px", color: "#f59e0b" }}>
                  {"★".repeat(Number(existingReview.rating))}
                  {"☆".repeat(5 - Number(existingReview.rating))}
                </div>

                <p>{existingReview.comment}</p>

                <small>
                  {existingReview.createdAt
                    ? new Date(existingReview.createdAt).toLocaleDateString()
                    : ""}
                </small>
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    margin: "12px 0",
                  }}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      onClick={() => setRating(star)}
                      style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        color: star <= rating ? "#f59e0b" : "#9ca3af",
                        fontSize: "28px",
                      }}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <textarea
                  placeholder="Review attendance, punctuality, behavior and work quality..."
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={4}
                  style={{
                    width: "100%",
                    padding: "12px",
                    marginBottom: "12px",
                    boxSizing: "border-box",
                  }}
                />

                <button
                  type="button"
                  className="applicant-accept"
                  onClick={submitReview}
                >
                  Submit Worker Review
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ApplicantDetails;
