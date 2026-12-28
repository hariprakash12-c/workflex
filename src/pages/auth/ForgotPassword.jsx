
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

function ForgotPassword() {
  const navigate = useNavigate();

  const [gmail, setGmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setSuccess(false);

    const normalizedGmail = gmail.trim().toLowerCase();

    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(normalizedGmail)) {
      setMessage("Please enter a valid Gmail address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "https://workflex-lpv2.onrender.com/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            gmail: normalizedGmail,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to process your request.");
        return;
      }

      sessionStorage.setItem("workflex_reset_gmail", normalizedGmail);

      setSuccess(true);
      setMessage(
        data.message || "OTP sent to your registered Gmail address."
      );

      setTimeout(() => {
        navigate("/reset-password");
      }, 1200);
    } catch (error) {
      console.error("Forgot password error:", error);
      setMessage(
        "Cannot connect to the WorkFlex server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-logo">
            <div className="auth-logo-icon">
              <Sparkles size={22} />
            </div>

            <span>
              Work<span>Flex</span>
            </span>
          </div>

          <div className="auth-brand-text">
            <div className="auth-brand-badge">
              <ShieldCheck size={16} />
              Secure account recovery
            </div>

            <h1>
              Get back to
              <span> your account.</span>
            </h1>

            <p>
              Enter your registered Gmail address to securely recover your
              WorkFlex account.
            </p>
          </div>

          <div className="auth-trust-card">
            <ShieldCheck size={25} />

            <div>
              <strong>Your security matters</strong>
              <span>Protected account • Verified access</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-box">
          <div className="auth-heading">
            <h2>Forgot password?</h2>
            <p>Enter your registered Gmail address.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label htmlFor="forgot-gmail">Gmail Address</label>

              <div className="auth-input-wrapper">
                <Mail size={19} />

                <input
                  id="forgot-gmail"
                  type="email"
                  value={gmail}
                  onChange={(e) => setGmail(e.target.value)}
                  placeholder="example@gmail.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {message && (
              <p
                role="status"
                style={{
                  color: success ? "#10b981" : "#ef4444",
                  fontSize: "13px",
                }}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Sending OTP..." : "Continue"}
            </button>
          </form>

          <Link to="/login" className="back-link">
            <ArrowLeft size={16} />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;