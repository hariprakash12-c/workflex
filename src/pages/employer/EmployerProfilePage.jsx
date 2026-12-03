import "./EmployerProfilePage.css";
import { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  Star,
  ShieldCheck,
  Camera,
  BriefcaseBusiness,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function EmployerProfilePage() {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
const [saving, setSaving] = useState(false);
const [profileMessage, setProfileMessage] = useState("");

const [formData, setFormData] = useState({
  name: currentUser?.companyName || currentUser?.company || currentUser?.name || "",
  email: currentUser?.email || currentUser?.gmail || "",
  phone: currentUser?.phone || "",
  companyType: currentUser?.companyType || "",
  location: currentUser?.location || "",
});

  const employerId = currentUser?._id || currentUser?.id;

  const companyName =
    currentUser?.companyName ||
    currentUser?.company ||
    currentUser?.name ||
    "WorkFlex Employer";

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!employerId) {
        setLoading(false);
        return;
      }

      try {
        const [reviewsResponse, jobsResponse] = await Promise.all([
          fetch(`/api/reviews/employer/${employerId}`),
          fetch(`/api/employer/jobs/${employerId}`),
        ]);

        if (reviewsResponse.ok) {
          const reviewsData = await reviewsResponse.json();
          setReviews(Array.isArray(reviewsData) ? reviewsData : []);
        }

        if (jobsResponse.ok) {
          const jobsData = await jobsResponse.json();
          setJobs(Array.isArray(jobsData) ? jobsData : []);
        }
      } catch (error) {
        console.error("Company profile loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [employerId]);

  const companyRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const activeJobs = jobs.filter(
    (job) => job.status === "Active"
  ).length;
  const handleProfileChange = (e) => {
  const { name, value } = e.target;

  setFormData((previous) => ({
    ...previous,
    [name]: value,
  }));
};

const handleSaveProfile = async (e) => {
  e.preventDefault();

  if (!employerId) {
    setProfileMessage("Please log in again.");
    return;
  }

  setSaving(true);
  setProfileMessage("");

  try {
    const response = await fetch(
      `/api/users/${employerId}/profile`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
        },
        body: JSON.stringify(formData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update profile.");
    }

  const updatedUser = {
  ...currentUser,
  ...data.user,
};

setCurrentUser(updatedUser);

localStorage.setItem("workflex_user", JSON.stringify(updatedUser));
localStorage.setItem("workflex_current_user", JSON.stringify(updatedUser));

setProfileMessage("Company profile updated successfully!");
setIsEditing(false);
  } catch (error) {
    setProfileMessage(error.message);
  } finally {
    setSaving(false);
  }
};

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Building2 size={15} />
              COMPANY PROFILE
            </span>

            <h1>Company Profile</h1>
            <p>
              Build trust by keeping your company information complete.
            </p>
          </div>
        </div>

        <div className="profile-layout">
          <div className="dashboard-section profile-main-card">
            <div className="profile-edit-action">
  {!isEditing && (
    <button
      type="button"
      className="dashboard-outline-btn"
      onClick={() => {
        setProfileMessage("");
        setIsEditing(true);
      }}
    >
      Edit Profile
    </button>
  )}
</div>

{isEditing && (
  <form onSubmit={handleSaveProfile} className="company-edit-form">
    <h3>Edit Company Details</h3>

    <label>Company Name</label>
    <input
      type="text"
      name="name"
      value={formData.name}
      onChange={handleProfileChange}
      required
    />

    <label>Company Email</label>
    <input
      type="email"
      name="email"
      value={formData.email}
      onChange={handleProfileChange}
      required
    />

    <label>Phone Number</label>
    <input
      type="tel"
      name="phone"
      value={formData.phone}
      onChange={handleProfileChange}
      required
    />

    <label>Company Type</label>
    <input
      type="text"
      name="companyType"
      value={formData.companyType}
      onChange={handleProfileChange}
    />

    <label>Location</label>
    <input
      type="text"
      name="location"
      value={formData.location}
      onChange={handleProfileChange}
    />

    <div className="company-edit-actions">
      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </button>

      <button
        type="button"
        onClick={() => setIsEditing(false)}
        disabled={saving}
      >
        Cancel
      </button>
    </div>
  </form>
)}

{profileMessage && (
  <p role="status">{profileMessage}</p>
)}
            <div className="profile-avatar">
              <Building2 size={42} />
            </div>

            <h2>{companyName}</h2>

            <p className="profile-role">
              {currentUser?.companyType ||
                "Company type not provided"}
            </p>

            <div className="profile-location">
              <MapPin size={16} />
              {currentUser?.location || "Location not provided"}
            </div>

            <div className="profile-rating">
              <Star size={17} />
              <strong>{loading ? "..." : companyRating}</strong>
              <span>Company Rating</span>
            </div>

            <p>
              {loading ? "Loading reviews..." : `${reviews.length} worker reviews`}
            </p>
          </div>

          <div className="dashboard-section">
            <div className="section-heading-left">
              <div>
                <h2>Company Overview</h2>
                <p>Your current WorkFlex activity.</p>
              </div>
            </div>

            <div className="dashboard-stats">
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">
                  <BriefcaseBusiness size={22} />
                </div>
                <div>
                  <strong>{loading ? "..." : jobs.length}</strong>
                  <span>Total Jobs</span>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">
                  <BriefcaseBusiness size={22} />
                </div>
                <div>
                  <strong>{loading ? "..." : activeJobs}</strong>
                  <span>Active Jobs</span>
                </div>
              </div>

              <div className="dashboard-stat-card">
                <div className="dashboard-stat-icon">
                  <Users size={22} />
                </div>
                <div>
                  <strong>{loading ? "..." : reviews.length}</strong>
                  <span>Worker Reviews</span>
                </div>
              </div>
            </div>

            <div className="profile-trust-card">
              <ShieldCheck size={28} />
              <div>
                <strong>WorkFlex Company Account</strong>
                <p>
                  Keep your company details and workplace information
                  updated to build worker confidence.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Workplace Photos</h2>
              <p>
                Show workers what your workplace looks like.
              </p>
            </div>

            <button
              type="button"
              className="dashboard-outline-btn"
              onClick={() => navigate("/employer/workplace")}
            >
              <Camera size={17} />
              Manage Workplace
            </button>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Company Reviews</h2>
              <p>Feedback submitted by workers.</p>
            </div>

            <button
              type="button"
              className="dashboard-outline-btn"
              onClick={() => navigate("/employer/reviews")}
            >
              View All Reviews
            </button>
          </div>

          {loading ? (
            <p>Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p>No company reviews received yet.</p>
          ) : (
            <div className="dashboard-job-grid">
              {reviews.slice(0, 3).map((review, index) => (
                <div
                  className="dashboard-job-card"
                  key={review._id || review.id || index}
                >
                  <div className="profile-rating">
                    <Star size={17} />
                    <strong>{review.rating || 0}/5</strong>
                  </div>

                  <h3>
                    {review.workerId?.name ||
                      review.workerName ||
                      "WorkFlex Worker"}
                  </h3>

                  <p>
                    {review.comment || "No written feedback provided."}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmployerProfilePage;
