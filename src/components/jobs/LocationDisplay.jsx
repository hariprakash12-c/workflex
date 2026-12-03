
import { MapPin } from "lucide-react";

function LocationDisplay({ location, className = "" }) {
  const displayLocation =
    typeof location === "string"
      ? location.trim()
      : location?.address ||
        location?.city ||
        location?.name ||
        "";

  if (!displayLocation) {
    return (
      <span className={`location-display ${className}`}>
        <MapPin size={16} />
        Location not provided
      </span>
    );
  }

  return (
    <span className={`location-display ${className}`}>
      <MapPin size={16} />
      <span>{displayLocation}</span>
    </span>
  );
}

export default LocationDisplay;
