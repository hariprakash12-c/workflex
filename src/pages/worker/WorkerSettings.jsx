
import { useEffect, useState } from "react";
import {
  Settings,
  ShieldCheck,
  Bell,
  Lock,
  LogOut,
  BriefcaseBusiness,
  CheckCircle,
  UserRound,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function WorkerSettings() {
const { currentUser, logout, setCurrentUser } = useAuth();

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(
        "workflex_worker_notifications"
      );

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

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
const [profile, setProfile] = useState({
  name: currentUser?.name || "",
  gmail: currentUser?.gmail || currentUser?.email || "",
  phone: currentUser?.phone || "",
  location: currentUser?.location || "",
  skills: currentUser?.skills?.join(", ") || "",
});

const [profileLoading, setProfileLoading] = useState(false);
const [profileMessage, setProfileMessage] = useState("");
const [profileError, setProfileError] = useState("");
const [editingProfile, setEditingProfile] = useState(false);
const [phoneOtp, setPhoneOtp] = useState("");
const [phoneOtpSent, setPhoneOtpSent] = useState(false);
const [phoneOtpLoading, setPhoneOtpLoading] = useState(false);
const [phoneOtpVerifiedFor, setPhoneOtpVerifiedFor] = useState("");
const [phoneOtpMessage, setPhoneOtpMessage] = useState("");
const [phoneOtpError, setPhoneOtpError] = useState("");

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

  const handlePasswordChange = (e) => {
    setPasswords((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordLoading(true);

    try {
      const token = localStorage.getItem("workflex_token");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "https://workflex-lpv2.onrender.com/api"}/users/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword: passwords.currentPassword,
            newPassword: passwords.newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to change password.");
      }

      setPasswordMessage(data.message);
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordError(error.message || "Something went wrong.");
    } finally {
      setPasswordLoading(false);
    }
  };
const handleProfileChange = (e) => {
  const { name, value } = e.target;

  setProfile((previous) => ({
    ...previous,
    [name]: value,
  }));

  if (name === "phone") {
    setPhoneOtp("");
    setPhoneOtpSent(false);
    setPhoneOtpVerifiedFor("");
    setPhoneOtpMessage("");
    setPhoneOtpError("");
  }
};
const handleSendPhoneOtp = async () => {
  setPhoneOtpError("");
  setPhoneOtpMessage("");

  const phone = profile.phone.replace(/\D/g, "").slice(-10);

  if (!/^[6-9]\d{9}$/.test(phone)) {
    setPhoneOtpError("Enter a valid 10-digit mobile number.");
    return;
  }

  setPhoneOtpLoading(true);

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL || "https://workflex-lpv2.onrender.com/api"}/auth/send-phone-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to send OTP.");
    }

    setPhoneOtpSent(true);
    setPhoneOtp("");
    setPhoneOtpVerifiedFor("");
    setPhoneOtpMessage("OTP sent successfully.");
  } catch (error) {
    setPhoneOtpError(error.message);
  } finally {
    setPhoneOtpLoading(false);
  }
};

const handleVerifyPhoneOtp = async () => {
  setPhoneOtpError("");
  setPhoneOtpMessage("");

  if (!/^\d{6}$/.test(phoneOtp)) {
    setPhoneOtpError("Enter the 6-digit OTP.");
    return;
  }

  setPhoneOtpLoading(true);

  try {
    const phone = profile.phone.replace(/\D/g, "").slice(-10);

    const response = await fetch(
      `${import.meta.env.VITE_API_URL || "https://workflex-lpv2.onrender.com/api"}/auth/verify-phone-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp: phoneOtp }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "OTP verification failed.");
    }

    setPhoneOtpVerifiedFor(phone);
    setPhoneOtpMessage("Phone number verified successfully!");
    setPhoneOtpError("");
  } catch (error) {
    setPhoneOtpError(error.message);
  } finally {
    setPhoneOtpLoading(false);
  }
};
const handleSaveProfile = async (e) => {
  e.preventDefault();

  setProfileMessage("");
  setProfileError("");
  const newPhone = profile.phone.replace(/\D/g, "").slice(-10);
const oldPhone = String(currentUser?.phone || "")
  .replace(/\D/g, "")
  .slice(-10);

if (newPhone !== oldPhone && phoneOtpVerifiedFor !== newPhone) {
  setProfileError("Please verify your new phone number before saving.");
  return;
}

  if (!profile.name.trim()) {
    setProfileError("Please enter your name.");
    return;
  }

  setProfileLoading(true);

  try {
    const token = localStorage.getItem("workflex_token");

    const skills = profile.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    const response = await fetch(
      `${import.meta.env.VITE_API_URL || "https://workflex-lpv2.onrender.com/api"}/users/worker-profile`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
       body: JSON.stringify({
  name: profile.name,
  gmail: profile.gmail,
  phone: profile.phone,
  location: profile.location,
  skills,
}),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update profile.");
    }

   setProfile({
  name: data.user.name || "",
  gmail: data.user.gmail || data.user.email || "",
  phone: data.user.phone || "",
  location: data.user.location || "",
  skills: data.user.skills?.join(", ") || "",
});
    const updatedUser = {
  ...currentUser,
  ...data.user,
};

setCurrentUser(updatedUser);

localStorage.setItem("workflex_user", JSON.stringify(updatedUser));
localStorage.setItem("workflex_current_user", JSON.stringify(updatedUser));

setPhoneOtpVerifiedFor("");
setPhoneOtpSent(false);
setPhoneOtp("");

    setProfileMessage("Worker profile updated successfully!");
    setEditingProfile(false);
  } catch (error) {
    setProfileError(error.message || "Something went wrong.");
  } finally {
    setProfileLoading(false);
  }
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
            <p>
              Manage your account, notifications and security
              preferences.
            </p>
          </div>
        </div>

        <div className="dashboard-section settings-grid">

          {/* Account Information */}
          <div className="settings-item">
            <div className="settings-icon">
              <UserRound size={22} />
            </div>

            <div>
              <h3>Account Information</h3>
              <p>Manage and view your WorkFlex account details.</p>

              <div className="settings-detail">
                <span>Email Address</span>
                <strong>
                  {currentUser?.gmail || currentUser?.email || "Worker"}
                </strong>
              </div>

              <div className="settings-detail">
                <span>Account Role</span>
                <strong>{currentUser?.role || "Worker"}</strong>
              </div>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="settings-item">
            <div className="settings-icon">
              <Bell size={22} />
            </div>

            <div>
              <h3>Notification Preferences</h3>
              <p>Choose which updates you want to receive.</p>

              <div className="settings-notifications">
                <label className="settings-option">
                  <input
                    type="checkbox"
                    checked={notifications.jobUpdates}
                    onChange={() =>
                      handleNotificationChange("jobUpdates")
                    }
                  />
                  <span>Job recommendations and new jobs</span>
                </label>

                <label className="settings-option">
                  <input
                    type="checkbox"
                    checked={notifications.applicationUpdates}
                    onChange={() =>
                      handleNotificationChange("applicationUpdates")
                    }
                  />
                  <span>Application status updates</span>
                </label>

                <label className="settings-option">
                  <input
                    type="checkbox"
                    checked={notifications.reminders}
                    onChange={() =>
                      handleNotificationChange("reminders")
                    }
                  />
                  <span>Work reminders</span>
                </label>
              </div>

              <div className="settings-saved">
                <CheckCircle size={15} />
                Preferences are saved automatically.
              </div>
            </div>
          </div>

          {/* Password and Security */}
          <div className="settings-item">
            <div className="settings-icon">
              <Lock size={22} />
            </div>

            <div>
              <h3>Password & Security</h3>
              <p>Change your account password securely.</p>

              <form onSubmit={handleChangePassword}>
                <div className="settings-password-fields">
                  <input
                    type={showPasswords ? "text" : "password"}
                    name="currentPassword"
                    placeholder="Current password"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    autoComplete="current-password"
                  />

                  <input
                    type={showPasswords ? "text" : "password"}
                    name="newPassword"
                    placeholder="New password (minimum 8 characters)"
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                  />

                  <input
                    type={showPasswords ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm new password"
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                  />
                </div>

                <label className="settings-option">
                  <input
                    type="checkbox"
                    checked={showPasswords}
                    onChange={() =>
                      setShowPasswords((previous) => !previous)
                    }
                  />
                  <span>Show passwords</span>
                </label>

                {passwordError && (
                  <p role="alert" style={{ color: "#dc2626" }}>
                    {passwordError}
                  </p>
                )}

                {passwordMessage && (
                  <p role="status" style={{ color: "#16a34a" }}>
                    {passwordMessage}
                  </p>
                )}

                <button
                  type="submit"
                  className="settings-logout-btn"
                  disabled={passwordLoading}
                >
                  {passwordLoading
                    ? "Changing..."
                    : "Change Password"}
                </button>
              </form>
            </div>
          </div>

         {/* Worker Account */}
<div className="settings-item">
  <div className="settings-icon">
    <BriefcaseBusiness size={22} />
  </div>

  <div>
    <h3>Worker Account</h3>
    <p>
      Manage your personal information and skills.
    </p>

    {!editingProfile ? (
      <>
        <div className="settings-detail">
          <span>Full Name</span>
          <strong>{profile.name || "Not provided"}</strong>
        </div>

        <div className="settings-detail">
          <span>Phone</span>
          <strong>{profile.phone || "Not provided"}</strong>
        </div>

        <div className="settings-detail">
          <span>Location</span>
          <strong>{profile.location || "Not provided"}</strong>
        </div>

        <div className="settings-detail">
          <span>Skills</span>
          <strong>{profile.skills || "No skills added"}</strong>
        </div>

        <button
          type="button"
          className="settings-logout-btn"
          onClick={() => {
            setProfileMessage("");
            setProfileError("");
            setEditingProfile(true);
          }}
        >
          Edit Worker Profile
        </button>
      </>
    ) : (
      <form onSubmit={handleSaveProfile}>
        <div className="settings-password-fields">
          <input
            type="text"
            name="name"
            placeholder="Full name"
            value={profile.name}
            onChange={handleProfileChange}
            required
          />
          <input
  type="email"
  name="gmail"
  placeholder="Gmail address"
  value={profile.gmail}
  onChange={handleProfileChange}
  required
/>

          <input
            type="tel"
            name="phone"
            placeholder="Phone number"
            value={profile.phone}
            onChange={handleProfileChange}
          />
          {profile.phone.replace(/\D/g, "").slice(-10) !==
  String(currentUser?.phone || "").replace(/\D/g, "").slice(-10) && (
  <div style={{ marginTop: "12px" }}>
    {!phoneOtpSent ? (
      <button
        type="button"
        className="settings-logout-btn"
        onClick={handleSendPhoneOtp}
        disabled={phoneOtpLoading}
      >
        {phoneOtpLoading ? "Sending OTP..." : "Send OTP"}
      </button>
    ) : (
      <>
        <input
          type="text"
          placeholder="Enter 6-digit OTP"
          value={phoneOtp}
          onChange={(e) =>
            setPhoneOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
          }
          maxLength={6}
        />

        <button
          type="button"
          className="settings-logout-btn"
          onClick={handleVerifyPhoneOtp}
          disabled={phoneOtpLoading}
        >
          {phoneOtpLoading ? "Verifying..." : "Verify OTP"}
        </button>
      </>
    )}

    {phoneOtpMessage && (
      <p style={{ color: "#15803d" }}>{phoneOtpMessage}</p>
    )}

    {phoneOtpError && (
      <p style={{ color: "#dc2626" }}>{phoneOtpError}</p>
    )}
  </div>
)}

          <input
            type="text"
            name="location"
            placeholder="Your location"
            value={profile.location}
            onChange={handleProfileChange}
          />

          <textarea
            name="skills"
            placeholder="Enter skills separated by commas"
            value={profile.skills}
            onChange={handleProfileChange}
            rows={3}
          />
        </div>

        <p>
          Example: Communication, Python, Excel
        </p>

        <button
          type="submit"
          className="settings-logout-btn"
          disabled={profileLoading}
        >
          {profileLoading ? "Saving..." : "Save Changes"}
        </button>

        <button
          type="button"
          className="settings-logout-btn"
          onClick={() => {
           setProfile({
  name: currentUser?.name || "",
  gmail: currentUser?.gmail || currentUser?.email || "",
  phone: currentUser?.phone || "",
  location: currentUser?.location || "",
  skills: currentUser?.skills?.join(", ") || "",
});
            setEditingProfile(false);
            setProfileError("");
            setProfileMessage("");
          }}
        >
          Cancel
        </button>
      </form>
    )}

    {profileError && (
      <p role="alert" style={{ color: "#dc2626" }}>
        {profileError}
      </p>
    )}

    {profileMessage && (
      <p role="status" style={{ color: "#16a34a" }}>
        {profileMessage}
      </p>
    )}
  </div>
</div>

          {/* Logout */}
          <div className="settings-item settings-logout">
            <div className="settings-icon logout-icon">
              <LogOut size={22} />
            </div>

            <div>
              <h3>Logout</h3>
              <p>Sign out of your WorkFlex worker account.</p>
            </div>

            <button
              type="button"
              className="settings-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default WorkerSettings;
