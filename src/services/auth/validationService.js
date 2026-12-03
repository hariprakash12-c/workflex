
export const validateGmail = (gmail) => {
  const value = String(gmail || "").trim().toLowerCase();

  if (!value) {
    return "Gmail address is required.";
  }

  if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(value)) {
    return "Please enter a valid Gmail address.";
  }

  return "";
};

export const validatePassword = (password) => {
  if (!password) {
    return "Password is required.";
  }

  if (password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  return "";
};

export const validatePhone = (phone) => {
  const value = String(phone || "").replace(/\D/g, "");

  if (!value) {
    return "Phone number is required.";
  }

  if (value.length !== 10) {
    return "Enter a valid 10-digit phone number.";
  }

  return "";
};

export const validateName = (name) => {
  if (!String(name || "").trim()) {
    return "Name is required.";
  }

  return "";
};

export const validateRegistration = (user = {}) => {
  const errors = {
    name: validateName(user.name),
    gmail: validateGmail(user.gmail || user.email),
    phone: validatePhone(user.phone),
    password: validatePassword(user.password),
  };

  if (!user.role) {
    errors.role = "Please select your account type.";
  }

  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => Boolean(message))
  );
};

export default {
  validateGmail,
  validatePassword,
  validatePhone,
  validateName,
  validateRegistration,
};
