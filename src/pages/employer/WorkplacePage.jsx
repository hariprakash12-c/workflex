
import { useEffect, useState } from "react";
import {
  MapPin,
  Camera,
  Navigation,
  Building2,
  Trash2,
  Save,
  Pencil,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function WorkplacePage() {
  const { currentUser, setCurrentUser } = useAuth();

  const employerId = currentUser?._id || currentUser?.id;

  const [location, setLocation] = useState(currentUser?.location || "");
  const [isEditingLocation, setIsEditingLocation] = useState(
    !currentUser?.location
  );
  const [workplacePhotos, setWorkplacePhotos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const token = localStorage.getItem("workflex_token");

  // Load workplace photos from MongoDB
  useEffect(() => {
    if (!employerId) return;

    const loadWorkplaceData = async () => {
      try {
        const response = await fetch(`${API_URL}/users/${employerId}`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load workplace data.");
        }

        setLocation(data.location || "");
        setWorkplacePhotos(data.workplacePhotos || []);

        setCurrentUser((previous) => ({
          ...previous,
          workplacePhotos: data.workplacePhotos || [],
          location: data.location || "",
        }));
      } catch (error) {
        console.error("Workplace loading error:", error);
      }
    };

    loadWorkplaceData();
  }, [employerId, setCurrentUser]);

  // Update location
  const saveLocation = async () => {
    if (!employerId) {
      alert("Company account not found. Please login again.");
      return;
    }

    if (!location.trim()) {
      alert("Please enter your workplace location.");
      return;
    }

    try {
      setSaving(true);

     const response = await fetch(`${API_URL}/users/${employerId}/location`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          location: location.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save location.");
      }

      setCurrentUser((previous) => ({
        ...previous,
        location: data.location || location.trim(),
      }));

      setIsEditingLocation(false);
      alert("Workplace location saved successfully.");
    } catch (error) {
      console.error("Location update error:", error);
      alert(error.message || "Unable to save workplace location.");
    } finally {
      setSaving(false);
    }
  };

  // Open Google Maps
  const openGoogleMaps = () => {
    if (!location.trim()) {
      alert("Please enter your workplace location first.");
      return;
    }

    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      location.trim()
    )}`;

    window.open(mapsUrl, "_blank", "noopener,noreferrer");
  };

  // Upload photos to Cloudinary through backend
  const uploadPhotos = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (files.length === 0) return;

    const validFiles = files.filter((file) =>
      file.type.startsWith("image/")
    );

    if (validFiles.length !== files.length) {
      alert("Please select image files only.");
    }

    const acceptedFiles = validFiles.filter(
      (file) => file.size <= 2 * 1024 * 1024
    );

    if (acceptedFiles.length !== validFiles.length) {
      alert("Each photo must be smaller than 2 MB.");
    }

    if (acceptedFiles.length === 0) return;

    if (!token) {
      alert("Please login again. Authentication token not found.");
      return;
    }

    try {
      setUploading(true);

      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append("photo", file);

        const response = await fetch(
          `${API_URL}/users/${employerId}/workplace-photos`,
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

        setWorkplacePhotos(data.workplacePhotos || []);

        setCurrentUser((previous) => ({
          ...previous,
          workplacePhotos: data.workplacePhotos || [],
        }));
      }

      alert("Workplace photos uploaded successfully!");
    } catch (error) {
      console.error("Photo upload error:", error);
      alert(error.message || "Unable to upload photos.");
    } finally {
      setUploading(false);
    }
  };

  // Delete photo from Cloudinary and MongoDB
  const removePhoto = async (photoId) => {
    if (!token) {
      alert("Please login again.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this photo?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/users/${employerId}/workplace-photos/${photoId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete photo.");
      }

      setWorkplacePhotos(data.workplacePhotos || []);

      setCurrentUser((previous) => ({
        ...previous,
        workplacePhotos: data.workplacePhotos || [],
      }));
    } catch (error) {
      console.error("Photo deletion error:", error);
      alert(error.message || "Unable to delete photo.");
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Building2 size={15} />
              WORKPLACE
            </span>

            <h1>Workplace Information</h1>
            <p>
              Help workers understand your workplace before applying.
            </p>
          </div>
        </div>

        {/* Workplace Location */}
        <div className="dashboard-section workplace-location-card">
          <div className="workplace-heading">
            <div className="workplace-icon">
              <MapPin size={24} />
            </div>

            <div>
              <h2>Work Location</h2>
              <p>
                {currentUser?.companyName ||
                  currentUser?.company ||
                  currentUser?.name ||
                  "Your Company"}
              </p>
            </div>
          </div>

          {isEditingLocation ? (
            <>
              <div className="settings-option">
                <label htmlFor="workplace-location">
                  Workplace address
                </label>

                <input
                  id="workplace-location"
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Enter city, area, and workplace address"
                />
              </div>

              <div className="workplace-actions">
                <button
                  type="button"
                  className="dashboard-primary-btn"
                  onClick={saveLocation}
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Location"}
                </button>

                {currentUser?.location && (
                  <button
                    type="button"
                    className="dashboard-outline-btn"
                    onClick={() => {
                      setLocation(currentUser.location);
                      setIsEditingLocation(false);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="workplace-address">
                <MapPin size={18} />
                <span>{location}</span>
              </div>

              <div className="workplace-actions">
                <button
                  type="button"
                  className="dashboard-outline-btn"
                  onClick={openGoogleMaps}
                >
                  <Navigation size={17} />
                  Open in Google Maps
                </button>

                <button
                  type="button"
                  className="dashboard-outline-btn"
                  onClick={() => setIsEditingLocation(true)}
                >
                  <Pencil size={17} />
                  Edit Location
                </button>
              </div>
            </>
          )}
        </div>

        {/* Workplace Photos */}
        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Workplace Photos</h2>
              <p>
                Show workers the actual workplace environment.
                Maximum 2 MB per photo.
              </p>
            </div>

            <label
              className="dashboard-outline-btn"
              style={{
                opacity: uploading ? 0.6 : 1,
                cursor: uploading ? "not-allowed" : "pointer",
              }}
            >
              <Camera size={17} />
              {uploading ? "Uploading..." : "Upload Photos"}

              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                disabled={uploading}
                onChange={uploadPhotos}
              />
            </label>
          </div>

          <div className="workplace-photo-grid">
            {workplacePhotos.length > 0 ? (
              workplacePhotos.map((photo, index) => (
                <div
                  className="workplace-photo-placeholder"
                  key={photo._id || photo.publicId || index}
                  style={{ position: "relative" }}
                >
                  <img
                    src={photo.url}
                    alt={`Workplace ${index + 1}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "12px",
                    }}
                  />

                  <button
                    type="button"
                    title="Remove photo"
                    onClick={() => removePhoto(photo._id)}
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                      border: "none",
                      borderRadius: "50%",
                      padding: "8px",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            ) : (
              <>
                <div className="workplace-photo-placeholder">
                  <Camera size={30} />
                  <span>Workplace Photo</span>
                </div>

                <div className="workplace-photo-placeholder">
                  <Camera size={30} />
                  <span>Office / Work Area</span>
                </div>

                <div className="workplace-photo-placeholder">
                  <Camera size={30} />
                  <span>Entrance</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkplacePage;
