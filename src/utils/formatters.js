
export const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTime = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatTime = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatCurrency = (amount) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "₹0";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatNumber = (number) => {
  const value = Number(number);

  if (!Number.isFinite(value)) return "0";

  return new Intl.NumberFormat("en-IN").format(value);
};

export const formatPercentage = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return "0%";

  return `${number.toFixed(1)}%`;
};

export const formatStatus = (status) => {
  if (!status) return "Unknown";

  return String(status)
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

export const getInitials = (name) => {
  if (!name || typeof name !== "string") return "U";

  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return "";

  const value = String(text);

  if (value.length <= maxLength) return value;

  return `${value.slice(0, maxLength).trim()}...`;
};

export const formatPhoneNumber = (phone) => {
  if (!phone) return "N/A";

  return String(phone);
};

export const getRelativeTime = (date) => {
  if (!date) return "Unknown";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Unknown";

  const difference = Date.now() - parsedDate.getTime();
  const minutes = Math.floor(difference / 60000);

  if (minutes < 1 && minutes >= 0) return "Just now";
  if (minutes < 60 && minutes >= 0) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24 && hours >= 0) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);

  if (days < 30 && days >= 0) return `${days} days ago`;

  return formatDate(date);
};

export default {
  formatDate,
  formatDateTime,
  formatTime,
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatStatus,
  getInitials,
  truncateText,
  formatPhoneNumber,
  getRelativeTime,
};
