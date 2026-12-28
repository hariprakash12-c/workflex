
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import OtpInput from "../../components/auth/OtpInput";

function VerifyPhone() {
  const navigate = useNavigate();
  const location = useLocation();

  const phone = location.state?.phone || "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const otpRequestedRef = useRef(false);

  useEffect(() => {
    const sendOtp = async () => {
      if (!phone || otpRequestedRef.current) return;
      otpRequestedRef.current = true;

      try {
        const response = await fetch(
          "https://workflex-lpv2.onrender.com/api/auth/send-phone-otp",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone }),
          }
        );
        const data = await response.json();
        if (!response.ok) {
          setError(data.message || "Unable to send the verification code.");
        } else if (data.demoOtp) {
          alert(`Demo OTP: ${data.demoOtp}`);
        }
      } catch {
        setError("Cannot connect to the WorkFlex server.");
      }
    };

    sendOtp();
  }, [phone]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");

    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    const pendingRegistration = localStorage.getItem(
      "workflex_pending_registration"
    );

    if (!pendingRegistration) {
      setError("Registration details not found. Please register again.");
      return;
    }

    let registrationData;

    try {
      registrationData = JSON.parse(pendingRegistration);
    } catch {
      setError("Registration details are invalid. Please register again.");
      return;
    }

    if (
      !registrationData.name ||
      !registrationData.gmail ||
      !registrationData.password ||
      !registrationData.phone ||
      !registrationData.role
    ) {
      setError("Some registration details are missing. Please register again.");
      return;
    }

    setLoading(true);

    try {
      const verifyResponse = await fetch(
        "https://workflex-lpv2.onrender.com/api/auth/verify-phone-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: registrationData.phone,
            otp,
          }),
        }
      );
      const verifyData = await verifyResponse.json();

      if (!verifyResponse.ok) {
        setError(verifyData.message || "Invalid OTP. Please try again.");
        return;
      }

      const response = await fetch(
        "https://workflex-lpv2.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...registrationData,
            gmail: registrationData.gmail.trim().toLowerCase(),
            role:
              registrationData.role === "employer"
                ? "Company"
                : "Worker",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed. Please try again.");
        return;
      }

      localStorage.removeItem("workflex_pending_registration");
      setVerified(true);

      navigate("/login", {
        replace: true,
        state: { registrationSuccess: true },
      });
    } catch (err) {
      console.error("Registration error:", err);
      setError(
        "Cannot connect to the WorkFlex server. Please ensure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setOtp("");
    setError("");
    try {
      const response = await fetch(
        "https://workflex-lpv2.onrender.com/api/auth/send-phone-otp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to resend the verification code.");
      } else if (data.demoOtp) {
        alert(`Demo OTP: ${data.demoOtp}`);
      } else {
        setError("A new verification code was sent.");
      }
    } catch {
      setError("Cannot connect to the WorkFlex server.");
    }
  };

  return (
    <div className="auth-page verify-page">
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
              Secure account verification
            </div>

            <h1>
              Protect your
              <span> WorkFlex </span>
              account.
            </h1>

            <p>
              Phone verification helps us build a safer marketplace for
              workers and companies.
            </p>
          </div>

          <div className="auth-trust-card">
            <ShieldCheck size={25} />

            <div>
              <strong>One verified account</strong>
              <span>
                Safer connections • Better trust • Real opportunities
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-box verify-box">
          {!verified ? (
            <>
              <div className="verify-icon">
                <ShieldCheck size={30} />
              </div>

              <div className="auth-heading">
                <h2>Verify your phone</h2>

                <p>
                  Enter the 6-digit code sent to{" "}
                  <strong>{phone || "+91 your mobile number"}</strong>
                </p>
              </div>

              <form onSubmit={handleVerify} className="verify-form">
                <OtpInput value={otp} onChange={setOtp} />

                {error && <p className="otp-error">{error}</p>}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={otp.length !== 6 || loading}
                >
                  {loading ? "Creating Account..." : "Verify Phone"}
                </button>
              </form>

              <div className="resend-section">
                <span>Didn't receive the code?</span>

                <button type="button" onClick={handleResend}>
                  Resend OTP
                </button>
              </div>

              <Link to="/register" className="back-link">
                <ArrowLeft size={16} />
                Back to registration
              </Link>

            </>
          ) : (
            <div className="verification-success">
              <div className="success-icon">
                <CheckCircle2 size={42} />
              </div>

              <h2>Phone verified!</h2>

              <p>Your WorkFlex account has been created successfully.</p>

              <span>Redirecting to Sign In...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VerifyPhone;
