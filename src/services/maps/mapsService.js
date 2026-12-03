
/**
 * Create a Google Maps search URL for a workplace.
 */
export const getGoogleMapsUrl = (location) => {
  const place = String(location || "").trim();

  if (!place) return "";

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
};

/**
 * Create a Google Maps directions URL.
 */
export const getDirectionsUrl = (destination, origin = "") => {
  const to = String(destination || "").trim();
  const from = String(origin || "").trim();

  if (!to) return "";

  const params = new URLSearchParams({
    api: "1",
    destination: to,
  });

  if (from) {
    params.set("origin", from);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
};

/**
 * Check whether a workplace location is available.
 */
export const hasValidLocation = (location) => {
  return Boolean(String(location || "").trim());
};

export default {
  getGoogleMapsUrl,
  getDirectionsUrl,
  hasValidLocation,
};
