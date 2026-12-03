
import { MapPin, ExternalLink } from "lucide-react";

function WorkLocation({
  location = "",
  address = "",
  city = "",
  state = "",
  mapUrl = "",
}) {
  const fullAddress =
    [address, city, state].filter(Boolean).join(", ") ||
    location ||
    "Work location not provided";

  const generatedMapUrl =
    mapUrl ||
    (fullAddress !== "Work location not provided"
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`
      : "");

  return (
    <section className="work-location">
      <h3>
        <MapPin size={21} />
        Work Location
      </h3>

      <p className="work-location-address">{fullAddress}</p>

      {generatedMapUrl ? (
        <a
          href={generatedMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="work-location-map-link"
        >
          <MapPin size={17} />
          View on Google Maps
          <ExternalLink size={15} />
        </a>
      ) : (
        <p className="work-location-unavailable">
          Map location is not available.
        </p>
      )}
    </section>
  );
}

export default WorkLocation;
