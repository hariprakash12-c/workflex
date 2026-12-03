
import { useEffect, useState } from "react";
import {
  Settings,
  ShieldCheck,
  Bell,
  Lock,
  LogOut,
  BriefcaseBusiness,
  CheckCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function WorkerSettings() {
  const { currentUser, logout } = useAuth();

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("workflex_worker_notifications");
      return saved
        ? JSON.parse(saved)
        : {
            jobUpdates: true,
            applicationUpdates: true,
            reminders: true,
          };
    } catch {
      return {
        jobUpdates: true,
        applicationUpdates: true,
        reminders: true,
      };
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "workflex_worker_notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  const handleNotificationChange = (key) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      window.location.href = "/login";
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

            <h1>Worker Settings</h1>
            <p>Manage your WorkFlex account and preferences.</p>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="settings-card">
            <ShieldCheck size={22} />
            <div>
              <h3>Account Information</h3>
              <p>
                Signed in as{" "}
                {currentUser?.gmail ||
                  currentUser?.email ||
                  "Worker"}
              </p>
              <p>
                Account role: {currentUser?.role || "Worker"}
              </p>
            </div>
          </div>

          <div className="settings-card">
            <Bell size={22} />
            <div>
              <h3>Notification Preferences</h3>
              <p>Choose which updates you want to receive.</p>

              <div className="settings-option">
                <label>
                  <input
                    type="checkbox"
                    checked={notifications.jobUpdates}
                    onChange={() =>
                      handleNotificationChange("jobUpdates")
                    }
                  />
                  Job recommendations and new jobs
                </label>
              </div>

              <div className="settings-option">
                <label>
                  <input
                    type="checkbox"
                    checked={notifications.applicationUpdates}
                    onChange={() =>
                      handleNotificationChange("applicationUpdates")
                    }
                  />
                  Application status updates
                </label>
              </div>

              <div className="settings-option">
                <label>
                  <input
                    type="checkbox"
                    checked={notifications.reminders}
                    onChange={() =>
                      handleNotificationChange("reminders")
                    }
                  />
                  Work reminders
                </label>
              </div>

              <p>
                <CheckCircle size={14} />
                Preferences are saved automatically.
              </p>
            </div>
          </div>

          <div className="settings-card">
            <Lock size={22} />
            <div>
              <h3>Password & Security</h3>
              <p>
                Your account password is managed through your
                WorkFlex account.
              </p>
              <p>
                Password changes are not available from this
                settings page yet.
              </p>
            </div>
          </div>

          <div className="settings-card">
            <BriefcaseBusiness size={22} />
            <div>
              <h3>Worker Account</h3>
              <p>
                Keep your profile and skills updated to improve
                your job-matching opportunities.
              </p>
            </div>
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

export default WorkerSettings;
