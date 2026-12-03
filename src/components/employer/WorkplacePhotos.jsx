
import { useState } from "react";
import { Camera, ImagePlus, X } from "lucide-react";

function WorkplacePhotos({
  photos = [],
  editable = false,
  onPhotosChange,
}) {
  const [preview, setPreview] = useState(null);

  const safePhotos = Array.isArray(photos) ? photos : [];

  const handleUpload = (event) => {
    const files = Array.from(event.target.files || []);

    const imageFiles = files.filter((file) =>
      file.type.startsWith("image/")
    );

    if (imageFiles.length === 0) return;

    const newPhotos = imageFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}`,
      name: file.name,
      url: URL.createObjectURL(file),
      file,
    }));

    onPhotosChange?.([...safePhotos, ...newPhotos]);

    event.target.value = "";
  };

  const handleRemove = (photoToRemove) => {
    const updatedPhotos = safePhotos.filter(
      (photo) => photo !== photoToRemove
    );

    if (photoToRemove.url?.startsWith("blob:")) {
      URL.revokeObjectURL(photoToRemove.url);
    }

    onPhotosChange?.(updatedPhotos);
  };

  return (
    <section className="workplace-photos">
      <div className="workplace-photos-header">
        <h3>
          <Camera size={21} />
          Workplace Photos
        </h3>

        {editable && (
          <label className="workplace-photo-upload">
            <ImagePlus size={17} />
            Add Photos
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleUpload}
            />
          </label>
        )}
      </div>

      {safePhotos.length > 0 ? (
        <div className="workplace-photo-grid">
          {safePhotos.map((photo, index) => {
            const imageUrl =
              typeof photo === "string"
                ? photo
                : photo.url || photo.imageUrl;

            if (!imageUrl) return null;

            return (
              <div
                className="workplace-photo-item"
                key={photo.id || photo._id || imageUrl || index}
              >
                <button
                  type="button"
                  className="workplace-photo-preview"
                  onClick={() => setPreview(imageUrl)}
                  aria-label={`View workplace photo ${index + 1}`}
                >
                  <img
                    src={imageUrl}
                    alt={`Workplace ${index + 1}`}
                  />
                </button>

                {editable && (
                  <button
                    type="button"
                    className="workplace-photo-remove"
                    onClick={() => handleRemove(photo)}
                    aria-label="Remove photo"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="workplace-photos-empty">
          No workplace photos have been added yet.
        </p>
      )}

      {preview && (
        <div
          className="workplace-photo-modal"
          onClick={() => setPreview(null)}
          role="presentation"
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            aria-label="Close photo preview"
          >
            <X size={24} />
          </button>

          <img src={preview} alt="Workplace preview" />
        </div>
      )}
    </section>
  );
}

export default WorkplacePhotos;
