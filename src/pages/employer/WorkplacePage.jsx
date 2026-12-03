
import { useEffect, useState } from "react";
import {
  MapPin,
  Camera,
  Navigation,
  Building2,
  Trash2,
  Save,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function WorkplacePage() {
  const { currentUser, setCurrentUser } = useAuth();

  const employerId = currentUser?._id || currentUser?.id;

  const [location, setLocation] = useState(
    currentUser?.location || ""
  );

  const [workplacePhotos, setWorkplacePhotos] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("workflex_workplace_photos") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLocation(currentUser?.location || "");
  }, [currentUser?.location]);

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

      const response = await fetch(
        `/api/users/${employerId}/location`,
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
        throw new Error(data.message || "Unable to save location.");
      }

      const updatedUser = {
        ...currentUser,
        location: data.location || location.trim(),
      };

      setCurrentUser(updatedUser);
      localStorage.setItem("workflex_user", JSON.stringify(updatedUser));

      alert("Workplace location saved successfully.");
    } catch (error) {
      console.error("Location update error:", error);
      alert(error.message || "Unable to save workplace location.");
    } finally {
      setSaving(false);
    }
  };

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

    const oversizedFiles = validFiles.filter(
      (file) => file.size > 2 * 1024 * 1024
    );

    if (oversizedFiles.length > 0) {
      alert("Each photo must be smaller than 2 MB.");
    }

    const acceptedFiles = validFiles.filter(
      (file) => file.size <= 2 * 1024 * 1024
    );

    if (acceptedFiles.length === 0) return;

    try {
      const newPhotos = await Promise.all(
        acceptedFiles.map(
          (file) =>
            new Promise((resolve, reject) => {
              const reader = new FileReader();

              reader.onload = () => {
                resolve({
                  id: `${Date.now()}-${file.name}-${Math.random()}`,
                  name: file.name,
                  url: reader.result,
                });
              };

              reader.onerror = () =>
                reject(new Error("Unable to read selected photo."));

              reader.readAsDataURL(file);
            })
        )
      );

      setWorkplacePhotos((previous) => {
        const updatedPhotos = [...previous, ...newPhotos];

        try {
          localStorage.setItem(
            "workflex_workplace_photos",
            JSON.stringify(updatedPhotos)
          );
          return updatedPhotos;
        } catch {
          alert(
            "Browser storage is full. Please remove some photos and try again."
          );
          return previous;
        }
      });
    } catch (error) {
      console.error("Photo upload error:", error);
      alert("Unable to upload photos. Please try again.");
    }
  };

  const removePhoto = (photoId) => {
    setWorkplacePhotos((previous) => {
      const updatedPhotos = previous.filter(
        (photo, index) =>
          (photo.id || String(index)) !== photoId
      );

      localStorage.setItem(
        "workflex_workplace_photos",
        JSON.stringify(updatedPhotos)
      );

      return updatedPhotos;
    });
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

          <div className="workplace-address">
            <MapPin size={18} />
            <span>{location || "No workplace location saved"}</span>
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

            <button
              type="button"
              className="dashboard-outline-btn"
              onClick={openGoogleMaps}
            >
              <Navigation size={17} />
              Open in Google Maps
            </button>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Workplace Photos</h2>
              <p>
                Show workers the actual workplace environment.
                Maximum 2 MB per photo.
              </p>
            </div>

            <label className="dashboard-outline-btn">
              <Camera size={17} />
              Upload Photos

              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={uploadPhotos}
              />
            </label>
          </div>

          <div className="workplace-photo-grid">
            {workplacePhotos.length > 0 ? (
              workplacePhotos.map((photo, index) => {
                const photoId = photo.id || String(index);

                return (
                  <div
                    className="workplace-photo-placeholder"
                    key={photoId}
                    style={{ position: "relative" }}
                  >
                    <img
                      src={photo.url}
                      alt={photo.name || "Workplace"}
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
                      onClick={() => removePhoto(photoId)}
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
                );
              })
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
