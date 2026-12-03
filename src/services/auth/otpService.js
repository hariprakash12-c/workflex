
const DEMO_OTP = "123456";

/**
 * Validate the six-digit demo OTP.
 */
export const verifyOtp = (enteredOtp) => {
  const otp = String(enteredOtp || "").trim();

  if (!/^\d{6}$/.test(otp)) {
    return {
      success: false,
      message: "Please enter a valid 6-digit OTP.",
    };
  }

  if (otp !== DEMO_OTP) {
    return {
      success: false,
      message: "Invalid OTP. Please try again.",
    };
  }

  return {
    success: true,
    message: "OTP verified successfully.",
  };
};

/**
 * Return the demo OTP for development use.
 */
export const getDemoOtp = () => DEMO_OTP;

export default {
  verifyOtp,
  getDemoOtp,
};
