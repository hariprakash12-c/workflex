
import api from "../api/api";

export const authService = {
  // Register a new worker or company.
  register: (userData) =>
    api.post("/auth/register", {
      name: userData.name,
      role: userData.role,
      gmail: userData.gmail || userData.email,
      phone: userData.phone,
      password: userData.password,
      location: userData.location || "",
      companyType: userData.companyType || "",
      skills: userData.skills || [],
    }),

  // Log in using Gmail and password.
  login: (gmail, password) =>
    api.post("/auth/login", {
      gmail,
      password,
    }),

  // Request a password-reset OTP.
  forgotPassword: (gmail) =>
    api.post("/auth/forgot-password", {
      gmail,
    }),

  // Verify the OTP and save a new password.
  resetPassword: (gmail, otp, password) =>
    api.post("/auth/reset-password", {
      gmail,
      otp,
      password,
    }),
};

export default authService;
