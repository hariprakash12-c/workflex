
import { useContext, useEffect, useState } from "react";
import {
  User,
  MapPin,
  Star,
  ShieldCheck,
  Camera,
  BriefcaseBusiness,
  Save,
  LoaderCircle,
} from "lucide-react";
import { AuthContext } from "../../context/AuthContext";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function WorkerProfilePage() {
  const { currentUser, setCurrentUser } = useContext(AuthContext);

  const [location, setLocation] = useState(currentUser?.location || "");
  const [profilePhoto, setProfilePhoto] = useState(
    currentUser?.profilePhoto || ""
  );
  const [reviews, setReviews] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const workerId = currentUser?._id || currentUser?.id;

  useEffect(() => {
    if (!workerId) {
      setLoadingReviews(false);
      return;
    }

    const loadReviews = async () => {
      try {
        const response = await fetch(
          `${API_URL}/worker-reviews/worker/${workerId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load reviews.");
        }

        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Could not load rating.");
      } finally {
        setLoadingReviews(false);
      }
    };

    loadReviews();
  }, [workerId]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const saveUserLocally = (updatedUser) => {
    localStorage.setItem("workflex_user", JSON.stringify(updatedUser));
    localStorage.setItem(
      "workflex_current_user",
      JSON.stringify(updatedUser)
    );

    setCurrentUser(updatedUser);
  };

  const saveLocation = async () => {
    if (!workerId) {
      setError("User ID not found. Please log in again.");
      return;
    }

    if (!location.trim()) {
      setError("Please enter your location.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/users/${workerId}/location`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            location: location.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save location.");
      }

      const updatedUser = {
        ...currentUser,
        location: data.location,
      };

      saveUserLocally(updatedUser);
      setLocation(data.location || "");
      setMessage("Location saved successfully.");
    } catch (err) {
      setError(err.message || "Could not save location.");
    } finally {
      setSaving(false);
    }
  };

 const handlePhotoChange = async (event) => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select a valid image.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Image size should be less than 5 MB.");
    return;
  }

  try {
    const userId = currentUser?._id || currentUser?.id;
    const token = localStorage.getItem("workflex_token");

    const formData = new FormData();
    formData.append("photo", file);

    const response = await fetch(
      `${API_URL}/users/${userId}/profile-photo`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Photo upload failed.");
    }

    const updatedUser = {
      ...currentUser,
      profilePhoto: data.profilePhoto.url,
    };

    setProfilePhoto(data.profilePhoto.url);
    saveUserLocally(updatedUser);

    alert("Profile photo uploaded successfully.");
  } catch (error) {
    console.error("Profile photo upload error:", error);
    alert(error.message || "Failed to upload profile photo.");
  }

  event.target.value = "";
};

  if (!currentUser) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <div className="empty-state">
            <User size={30} />
            <h3>Profile Not Available</h3>
            <p>Please log in again to view your profile.</p>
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
              <User size={15} />
              MY PROFILE
            </span>

            <h1>My Profile</h1>
            <p>
              Manage your personal information and work profile.
            </p>
          </div>
        </div>

        {error && (
          <div className="empty-state">
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="empty-state">
            <p>{message}</p>
          </div>
        )}

        <div className="profile-layout">
          <div className="dashboard-section profile-main-card">
            <div className="profile-avatar">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Worker profile"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "50%",
                  }}
                />
              ) : (
                <User size={42} />
              )}
            </div>

            <label
              htmlFor="worker-profile-photo"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                marginTop: "12px",
              }}
            >
              <Camera size={17} />
              {profilePhoto ? "Change Photo" : "Upload Photo"}
            </label>

            <input
              id="worker-profile-photo"
              type="file"
              accept="image/*"
              hidden
              onChange={handlePhotoChange}
            />

            <h2>{currentUser.name || "Worker"}</h2>

            <p className="profile-role">Job Seeker</p>

            <div className="profile-location">
              <MapPin size={16} />
              {currentUser.location || "Location not provided"}
            </div>

            <div className="profile-rating">
              {loadingReviews ? (
                <LoaderCircle size={17} />
              ) : (
                <Star size={17} />
              )}

              <strong>
                {loadingReviews ? "..." : averageRating}
              </strong>

              <span>
                {reviews.length} Review
                {reviews.length === 1 ? "" : "s"}
              </span>
            </div>

            <div style={{ marginTop: "20px", width: "100%" }}>
              <label htmlFor="worker-location">
                Your Location
              </label>

              <input
                id="worker-location"
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Enter your city or location"
              />

              <button
                type="button"
                onClick={saveLocation}
                disabled={saving}
                style={{ marginTop: "10px" }}
              >
                {saving ? (
                  <>
                    <LoaderCircle size={16} />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Location
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <div className="dashboard-section">
              <div className="section-heading-left">
                <div>
                  <h2>Personal Information</h2>
                  <p>Your registered account details.</p>
                </div>
              </div>

              <div className="profile-info-list">
                <p>
                  <strong>Full Name:</strong>{" "}
                  {currentUser.name || "Not provided"}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {currentUser.gmail ||
                    currentUser.email ||
                    "Not provided"}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {currentUser.phone ||
                    currentUser.phoneNumber ||
                    "Not provided"}
                </p>

                <p>
                  <strong>Location:</strong>{" "}
                  {currentUser.location || "Not provided"}
                </p>
              </div>
            </div>

            <div
              className="dashboard-section"
              style={{ marginTop: "16px" }}
            >
              <div className="section-heading-left">
                <div>
                  <h2>Trust Status</h2>
                  <p>Your available profile information.</p>
                </div>
              </div>

              <div className="profile-trust-card">
                <ShieldCheck size={28} />

                <div>
                  <strong>Profile Information</strong>
                  <p>
                    Keep your contact details and location up to date
                    to help companies understand your profile.
                  </p>
                </div>
              </div>

              <div className="profile-trust-card">
                <BriefcaseBusiness size={25} />

                <div>
                  <strong>Company Reviews</strong>
                  <p>
                    {reviews.length > 0
                      ? `You have received ${reviews.length} company review(s).`
                      : "You have not received company reviews yet."}
                  </p>
                </div>
              </div>

            <p
  style={{
    marginTop: "12px",
    color: currentUser?.phoneVerified ? "#15803d" : "#dc2626",
    fontWeight: "600",
  }}
>
  {currentUser?.phoneVerified
    ? "✓ Phone number verified"
    : "Phone number not verified"}
</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkerProfilePage;
