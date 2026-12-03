
export const validateEmail = (email) => {
  if (!email || typeof email !== "string") {
    return {
      valid: false,
      message: "Email is required.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@gmail\.com$/.test(normalizedEmail)) {
    return {
      valid: false,
      message: "Please enter a valid Gmail address.",
    };
  }

  return {
    valid: true,
    message: "",
  };
};

export const validatePhone = (phone) => {
  if (!phone) {
    return {
      valid: false,
      message: "Phone number is required.",
    };
  }

  const normalizedPhone = String(phone).replace(/\D/g, "");

  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return {
      valid: false,
      message: "Enter a valid 10-digit Indian mobile number.",
    };
  }

  return {
    valid: true,
    message: "",
  };
};

export const validatePassword = (password) => {
  if (!password) {
    return {
      valid: false,
      message: "Password is required.",
    };
  }

  if (password.length < 8) {
    return {
      valid: false,
      message: "Password must contain at least 8 characters.",
    };
  }

  return {
    valid: true,
    message: "",
  };
};

export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) {
    return {
      valid: false,
      message: "Please confirm your password.",
    };
  }

  if (password !== confirmPassword) {
    return {
      valid: false,
      message: "Passwords do not match.",
    };
  }

  return {
    valid: true,
    message: "",
  };
};

export const validateRequired = (value, fieldName = "This field") => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return {
      valid: false,
      message: `${fieldName} is required.`,
    };
  }

  return {
    valid: true,
    message: "",
  };
};

export const validateNumber = (
  value,
  { min = -Infinity, max = Infinity, fieldName = "Value" } = {}
) => {
  if (value === "" || value === null || value === undefined) {
    return {
      valid: false,
      message: `${fieldName} is required.`,
    };
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return {
      valid: false,
      message: `${fieldName} must be a valid number.`,
    };
  }

  if (number < min || number > max) {
    return {
      valid: false,
      message: `${fieldName} must be between ${min} and ${max}.`,
    };
  }

  return {
    valid: true,
    message: "",
  };
};

export const validateOtp = (otp) => {
  if (!otp) {
    return {
      valid: false,
      message: "OTP is required.",
    };
  }

  if (!/^\d{6}$/.test(String(otp).trim())) {
    return {
      valid: false,
      message: "Enter a valid 6-digit OTP.",
    };
  }

  return {
    valid: true,
    message: "",
  };
};

export const validateRating = (rating) => {
  const value = Number(rating);

  if (!Number.isInteger(value) || value < 1 || value > 5) {
    return {
      valid: false,
      message: "Rating must be between 1 and 5.",
    };
  }

  return {
    valid: true,
    message: "",
  };
};

export default {
  validateEmail,
  validatePhone,
  validatePassword,
  validateConfirmPassword,
  validateRequired,
  validateNumber,
  validateOtp,
  validateRating,
};
