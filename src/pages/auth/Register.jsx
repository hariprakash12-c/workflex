
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

import RoleSelector from "../../components/auth/RoleSelector";
import GmailInput from "../../components/auth/GmailInput";
import PhoneInput from "../../components/auth/PhoneInput";
import PasswordInput from "../../components/auth/PasswordInput";

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("seeker");
  const [gmail, setGmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [companyType, setCompanyType] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const normalizedGmail = gmail.trim().toLowerCase();
    const normalizedName = name.trim();

    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(normalizedGmail)) {
      alert("Please enter a valid Gmail address.");
      return;
    }

    if (!normalizedName) {
      alert("Please enter your name or company name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    if (role === "employer" && !companyType.trim()) {
      alert("Please enter your company type.");
      return;
    }

    if (role === "employer" && !location.trim()) {
      alert("Please enter your workplace location.");
      return;
    }

    const registrationData = {
      name: normalizedName,
      role,
      gmail: normalizedGmail,
      phone: phone.trim(),
      password,
      location: role === "employer" ? location.trim() : "",
      companyType: role === "employer" ? companyType.trim() : "",
    };

    localStorage.setItem(
      "workflex_pending_registration",
      JSON.stringify(registrationData)
    );

    navigate("/verify-phone", {
      state: { phone: phone.trim() },
    });
  };

  return (
    <div className="auth-page register-page">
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
              Join a trusted work network
            </div>

            <h1>
              Your next
              <span> opportunity</span>
              <br />
              starts here.
            </h1>

            <p>
              Create your WorkFlex account and discover trusted opportunities
              built around flexibility, skills and transparency.
            </p>
          </div>

          <div className="auth-trust-card">
            <ShieldCheck size={25} />

            <div>
              <strong>Built around trust</strong>
              <span>
                Identity verification • Reviews • Transparent work
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-box register-box">
          <div className="auth-heading">
            <h2>Create your account</h2>
            <p>Choose your role and enter your details.</p>
          </div>

          <form className="register-form" onSubmit={handleSubmit}>
            <RoleSelector value={role} onChange={setRole} />

            <div className="auth-input-group">
              <label>
                {role === "employer" ? "Company Name" : "Full Name"}
              </label>

              <div className="auth-input-wrapper">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    role === "employer"
                      ? "Enter company name"
                      : "Enter your full name"
                  }
                  required
                />
              </div>
            </div>

            <GmailInput value={gmail} onChange={setGmail} />

            <PhoneInput value={phone} onChange={setPhone} />

            <PasswordInput
              value={password}
              onChange={setPassword}
              label="Create Password"
            />

            {role === "employer" && (
              <>
                <div className="auth-input-group">
                  <label>Company Type</label>

                  <div className="auth-input-wrapper">
                    <input
                      type="text"
                      value={companyType}
                      onChange={(e) => setCompanyType(e.target.value)}
                      placeholder="e.g. Restaurant, Retail, Warehouse, IT"
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Work Location</label>

                  <div className="auth-input-wrapper">
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Enter company work location"
                      required
                    />
                  </div>

                  <small className="input-hint">
                    Your workplace location will be visible to workers.
                  </small>
                </div>
              </>
            )}

            <button type="submit" className="auth-submit">
              Continue to Phone Verification
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-divider">
            <span>Already have an account?</span>
          </div>

          <Link to="/login" className="auth-secondary-btn">
            Sign in to WorkFlex
          </Link>

          <p className="auth-footer-text">
            Your information is used to create a secure and trusted WorkFlex
            account.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
