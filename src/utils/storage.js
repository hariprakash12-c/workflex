
import { STORAGE_KEYS } from "./constants";

const isBrowser = typeof window !== "undefined";

export const getStorage = () => {
  return isBrowser ? window.localStorage : null;
};

export const getItem = (key, fallback = null) => {
  try {
    const storage = getStorage();

    if (!storage) return fallback;

    const value = storage.getItem(key);

    if (value === null) return fallback;

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  } catch (error) {
    console.error("Storage read error:", error);
    return fallback;
  }
};

export const setItem = (key, value) => {
  try {
    const storage = getStorage();

    if (!storage) return false;

    const storedValue =
      typeof value === "string" ? value : JSON.stringify(value);

    storage.setItem(key, storedValue);

    return true;
  } catch (error) {
    console.error("Storage write error:", error);
    return false;
  }
};

export const removeItem = (key) => {
  try {
    const storage = getStorage();

    if (!storage) return false;

    storage.removeItem(key);

    return true;
  } catch (error) {
    console.error("Storage removal error:", error);
    return false;
  }
};

export const clearStorage = () => {
  try {
    const storage = getStorage();

    if (!storage) return false;

    storage.clear();

    return true;
  } catch (error) {
    console.error("Storage clear error:", error);
    return false;
  }
};

export const getCurrentUser = () => {
  return (
    getItem(STORAGE_KEYS.CURRENT_USER) ||
    getItem(STORAGE_KEYS.USER)
  );
};

export const setCurrentUser = (user) => {
  if (!user) return false;

  const first = setItem(STORAGE_KEYS.CURRENT_USER, user);
  const second = setItem(STORAGE_KEYS.USER, user);

  return first && second;
};

export const removeCurrentUser = () => {
  removeItem(STORAGE_KEYS.CURRENT_USER);
  removeItem(STORAGE_KEYS.USER);
  removeItem(STORAGE_KEYS.LOGGED_IN);
};

export const getAuthStatus = () => {
  return Boolean(getCurrentUser());
};

export const getSavedJobs = () => {
  const savedJobs = getItem(STORAGE_KEYS.SAVED_JOBS, []);

  return Array.isArray(savedJobs) ? savedJobs : [];
};

export const setSavedJobs = (jobs) => {
  return setItem(
    STORAGE_KEYS.SAVED_JOBS,
    Array.isArray(jobs) ? jobs : []
  );
};

export const clearAuthStorage = () => {
  removeCurrentUser();
  removeItem("workflex_token");
};

export default {
  getStorage,
  getItem,
  setItem,
  removeItem,
  clearStorage,
  getCurrentUser,
  setCurrentUser,
  removeCurrentUser,
  getAuthStatus,
  getSavedJobs,
  setSavedJobs,
  clearAuthStorage,
};
