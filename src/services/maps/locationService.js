
/**
 * Get the user's current GPS coordinates.
 * The browser will ask for location permission.
 */
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        const messages = {
          1: "Location permission was denied.",
          2: "Your current location is unavailable.",
          3: "Location request timed out.",
        };

        reject(
          new Error(
            messages[error.code] || "Unable to get your current location."
          )
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
};

/**
 * Create a Google Maps URL from GPS coordinates.
 */
export const getLocationMapUrl = (latitude, longitude) => {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return "";
  }

  return `https://www.google.com/maps?q=${latitude},${longitude}`;
};

export default {
  getCurrentLocation,
  getLocationMapUrl,
};
