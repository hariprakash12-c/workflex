
import { Navigate, Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Sparkles } from "lucide-react";
import AuthForm from "../../components/auth/AuthForm";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login, currentUser, isAuthenticated } = useAuth();

if (isAuthenticated && currentUser) {
  const role = String(currentUser.role || "").toLowerCase();

  if (role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (role === "company" || role === "employer") {
    return <Navigate to="/employer/dashboard" replace />;
  }

  return <Navigate to="/seeker/dashboard" replace />;
}

  const handleLogin = async (formData) => {
    try {
      const response = await fetch("https://workflex-lpv2.onrender.com/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gmail: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Invalid Gmail or password.");
        return;
      }

      if (!data.user) {
        alert("Login failed. User information was not received.");
        return;
      }

      const registeredUser = {
        ...data.user,
        id: data.user.id || data.user._id,
        name: data.user.name || "",
        gmail:
          data.user.gmail ||
          data.user.email ||
          formData.email.trim().toLowerCase(),
      };

      login(registeredUser, data.token);

     const role = String(registeredUser.role || "").toLowerCase();

if (role === "admin") {
  navigate("/admin/dashboard", { replace: true });
} else if (role === "employer" || role === "company") {
  navigate("/employer/dashboard", { replace: true });
} else {
  navigate("/seeker/dashboard", { replace: true });
}
    } catch (error) {
      console.error("Login error:", error);
      alert("Cannot connect to WorkFlex server. Please try again.");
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
              Trusted Work Marketplace
            </div>

            <h1>
              Work with
              <span> confidence.</span>
            </h1>

            <p>
              Connect with trusted workers and companies through flexible,
              transparent and AI-powered opportunities.
            </p>
          </div>

          <div className="auth-trust-card">
            <ShieldCheck size={25} />
            <div>
              <strong>Trust comes first</strong>
              <span>Verified accounts • Ratings • Secure access</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-box">
          <div className="auth-heading">
            <h2>Welcome back</h2>
            <p>Sign in to continue to your WorkFlex account.</p>
          </div>

          <AuthForm mode="login" onSubmit={handleLogin} />

          <div className="auth-divider">
            <span>New to WorkFlex?</span>
          </div>

          <Link to="/register" className="auth-secondary-btn">
            Create a new account
          </Link>

          <p className="auth-footer-text">
            By continuing, you agree to WorkFlex's Terms and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
