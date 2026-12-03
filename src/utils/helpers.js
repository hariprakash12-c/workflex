
export const isValidEmail = (email) => {
  if (!email || typeof email !== "string") return false;

  return /^[^\s@]+@gmail\.com$/i.test(email.trim());
};

export const isValidPhone = (phone) => {
  if (!phone) return false;

  const cleanedPhone = String(phone).replace(/\D/g, "");

  return /^[6-9]\d{9}$/.test(cleanedPhone);
};

export const getUserId = (user) => {
  if (!user) return null;

  return user.id || user._id || user.userId || null;
};

export const getUserName = (user) => {
  if (!user) return "User";

  return (
    user.name ||
    user.fullName ||
    user.username ||
    user.gmail ||
    user.email ||
    "User"
  );
};

export const getUserRole = (user) => {
  if (!user) return null;

  return String(user.role || "").toLowerCase();
};

export const getEmployerId = (user) => {
  if (!user) return null;

  return (
    user.employerId ||
    user.id ||
    user._id ||
    null
  );
};

export const getWorkerId = (user) => {
  if (!user) return null;

  return (
    user.workerId ||
    user.id ||
    user._id ||
    null
  );
};

export const safeJsonParse = (value, fallback = null) => {
  if (typeof value !== "string") return fallback;

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const getErrorMessage = (error, fallback = "Something went wrong.") => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
};

export const getArray = (value) => {
  return Array.isArray(value) ? value : [];
};

export const isEmpty = (value) => {
  if (value === null || value === undefined) return true;

  if (typeof value === "string") return value.trim().length === 0;

  if (Array.isArray(value)) return value.length === 0;

  if (typeof value === "object") {
    return Object.keys(value).length === 0;
  }

  return false;
};

export const getStatusColor = (status) => {
  const normalizedStatus = String(status || "").toLowerCase();

  if (["accepted", "completed", "active", "verified"].includes(normalizedStatus)) {
    return "success";
  }

  if (["pending", "in progress", "processing"].includes(normalizedStatus)) {
    return "warning";
  }

  if (["rejected", "cancelled", "canceled", "failed"].includes(normalizedStatus)) {
    return "danger";
  }

  return "secondary";
};

export const capitalizeFirstLetter = (value) => {
  if (!value) return "";

  const text = String(value);

  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const debounce = (callback, delay = 300) => {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);
  };
};

export const scrollToTop = () => {
  if (typeof window !== "undefined") {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }
};

export default {
  isValidEmail,
  isValidPhone,
  getUserId,
  getUserName,
  getUserRole,
  getEmployerId,
  getWorkerId,
  safeJsonParse,
  getErrorMessage,
  getArray,
  isEmpty,
  getStatusColor,
  capitalizeFirstLetter,
  debounce,
  scrollToTop,
};
