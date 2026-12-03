
import { useEffect, useState } from "react";
import {
  Settings,
  User,
  Bell,
  ShieldCheck,
  Lock,
  LogOut,
  CheckCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function EmployerSettings() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(
        "workflex_employer_notifications"
      );

      return saved
        ? JSON.parse(saved)
        : {
            jobApplications: true,
            jobUpdates: true,
            workerReviews: true,
          };
    } catch {
      return {
        jobApplications: true,
        jobUpdates: true,
        workerReviews: true,
      };
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "workflex_employer_notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  const toggleNotification = (key) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Settings size={15} />
              SETTINGS
            </span>

            <h1>Company Settings</h1>
            <p>
              Manage your account, security and notification preferences.
            </p>
          </div>
        </div>

        <div className="dashboard-section settings-grid">
          <div className="settings-item">
            <div className="settings-icon">
              <User size={20} />
            </div>

            <div>
              <h3>Account Information</h3>
              <p>
                {currentUser?.gmail ||
                  currentUser?.email ||
                  "Company account"}
              </p>
            </div>

            <button
              type="button"
              className="dashboard-outline-btn"
              onClick={() => navigate("/employer/profile")}
            >
              Manage
            </button>
          </div>

          <div className="settings-item">
            <div className="settings-icon">
              <Bell size={20} />
            </div>

            <div>
              <h3>Notifications</h3>
              <p>Choose which company updates you want to receive.</p>

              <div className="settings-option">
                <label>
                  <input
                    type="checkbox"
                    checked={notifications.jobApplications}
                    onChange={() =>
                      toggleNotification("jobApplications")
                    }
                  />
                  New job applications
                </label>
              </div>

              <div className="settings-option">
                <label>
                  <input
                    type="checkbox"
                    checked={notifications.jobUpdates}
                    onChange={() => toggleNotification("jobUpdates")}
                  />
                  Job status updates
                </label>
              </div>

              <div className="settings-option">
                <label>
                  <input
                    type="checkbox"
                    checked={notifications.workerReviews}
                    onChange={() =>
                      toggleNotification("workerReviews")
                    }
                  />
                  Worker reviews
                </label>
              </div>

              <p>
                <CheckCircle size={14} />
                Preferences are saved automatically.
              </p>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-icon">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h3>Trust Center</h3>
              <p>
                View your company trust information and workplace details.
              </p>
            </div>

            <button
              type="button"
              className="dashboard-outline-btn"
              onClick={() => navigate("/employer/trust")}
            >
              View
            </button>
          </div>

          <div className="settings-item">
            <div className="settings-icon">
              <Lock size={20} />
            </div>

            <div>
              <h3>Password & Security</h3>
              <p>
                Use the password recovery process to reset your account
                password.
              </p>
            </div>

            <button
              type="button"
              className="dashboard-outline-btn"
              onClick={() => navigate("/forgot-password")}
            >
              Reset Password
            </button>
          </div>

          <button
            type="button"
            className="dashboard-primary-btn"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmployerSettings;
