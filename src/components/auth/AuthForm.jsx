
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Link } from "react-router-dom";

function AuthForm({ mode = "login", onSubmit }) {
  const isLogin = mode === "login";

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const email = formData.email.trim().toLowerCase();

  const isAdminEmail = email === "admin@workflex.com";
const isGmail = /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email);

if (!isGmail && !(isLogin && isAdminEmail)) {
  setError("Please enter a valid Gmail address.");
  return;
}

    if (!formData.password) {
      setError("Please enter your password.");
      return;
    }

    if (onSubmit) {
      onSubmit({
        email,
        password: formData.password,
      });
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-input-group">
        <label htmlFor="login-email">Gmail Address</label>

        <div className="auth-input-wrapper">
          <Mail size={19} />

          <input
            id="login-email"
            type="email"
            name="email"
            placeholder="Enter your Gmail address"
            value={formData.email}
            onChange={handleChange}
            autoComplete="username"
            required
          />
        </div>
      </div>

      <div className="auth-input-group">
        <label htmlFor="login-password">Password</label>

        <div className="auth-input-wrapper">
          <LockKeyhole size={19} />

          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
      </div>

      {error && <p className="otp-error">{error}</p>}

      {isLogin && (
        <div className="auth-forgot">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
      )}

      <button type="submit" className="auth-submit">
        {isLogin ? "Sign In" : "Create Account"}
      </button>
    </form>
  );
}

export default AuthForm;
