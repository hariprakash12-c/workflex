
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";

function ResetPassword() {
  const navigate = useNavigate();

  const gmail = sessionStorage.getItem("workflex_reset_gmail") || "";

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!gmail) {
      setError("Please request a password reset first.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the valid 6-digit OTP.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "https://workflex-lpv2.onrender.com/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            gmail,
            otp,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to reset password.");
      }

      sessionStorage.removeItem("workflex_reset_gmail");
      setSuccess("Password changed successfully. Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <Link to="/login" className="auth-back-link">
            <ArrowLeft size={17} />
            Back to Login
          </Link>

          <div className="auth-icon">
            <ShieldCheck size={32} />
          </div>

          <h1>Reset Password</h1>
          <p className="auth-subtitle">
            Enter the OTP sent to your Gmail and create a new password.
          </p>

          {gmail && (
            <div className="auth-info-box">
              <strong>Gmail:</strong> {gmail}
            </div>
          )}

          {!gmail ? (
            <div className="auth-message error">
              Please request a password reset first.
              <Link to="/forgot-password"> Request OTP</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="auth-form-group">
                <label htmlFor="reset-otp">6-Digit OTP</label>
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                />
              </div>

              <div className="auth-form-group">
                <label htmlFor="new-password">New Password</label>
                <div className="auth-password-wrapper">
                  <LockKeyhole size={18} />
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <small>Use at least 8 characters.</small>
              </div>

              <div className="auth-form-group">
                <label htmlFor="confirm-password">Confirm New Password</label>
                <div className="auth-password-wrapper">
                  <LockKeyhole size={18} />
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="auth-message error">
                  {error}
                </div>
              )}

              {success && (
                <div className="auth-message success">
                  <CheckCircle size={17} />
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading || Boolean(success)}
              >
                {loading ? "Updating Password..." : "Reset Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
