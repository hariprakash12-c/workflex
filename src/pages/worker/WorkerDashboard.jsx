
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  LogOut,
  MapPin,
  ShieldCheck,
  Star,
  Search,
  User,
  FileText,
  Bookmark,
  Flag,
  Settings,
  Clock,
  LoaderCircle,
  AlertCircle,
  Sparkles,
  Building2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "../../components/common/NotificationBell";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function WorkerDashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [matchedJobs, setMatchedJobs] = useState([]);
  const [availableJobs, setAvailableJobs] = useState(0);
  const [applicationCount, setApplicationCount] = useState(0);
  const [averageRating, setAverageRating] = useState("0.0");
  const [trustScore, setTrustScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const workerId = currentUser?._id || currentUser?.id;

  const loadDashboard = useCallback(async () => {
    if (!workerId) {
      setError("Worker account not found. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const endpoints = [
        `${API_URL}/matches/worker/${workerId}`,
        `${API_URL}/jobs`,
        `${API_URL}/applications/worker/${workerId}`,
        `${API_URL}/worker-reviews/worker/${workerId}`,
      ];
const token = localStorage.getItem("workflex_token");

const responses = await Promise.all(
  endpoints.map((url) =>
    fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  )
);
      const results = await Promise.all(
        responses.map(async (response) => {
          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data.message || "Could not load dashboard information."
            );
          }

          return data;
        })
      );

      const [matchesData, jobsData, applicationsData, reviewsData] =
        results;

      const matches = Array.isArray(matchesData) ? matchesData : [];
      const jobs = Array.isArray(jobsData) ? jobsData : [];
      const applications = Array.isArray(applicationsData)
        ? applicationsData
        : [];
      const reviews = Array.isArray(reviewsData) ? reviewsData : [];

      setMatchedJobs(matches);
      setAvailableJobs(jobs.length);
      setApplicationCount(applications.length);

      const rating =
        reviews.length > 0
          ? reviews.reduce(
              (total, review) =>
                total + Number(review.rating || 0),
              0
            ) / reviews.length
          : 0;

      setAverageRating(rating.toFixed(1));

      const completedJobs = applications.filter(
        (application) => application.status === "Completed"
      ).length;

      const profileComplete = Boolean(
        currentUser?.name &&
        (currentUser?.gmail || currentUser?.email) &&
        currentUser?.phone &&
        currentUser?.location
      );

      const calculatedTrust =
        (profileComplete ? 25 : 0) +
        (currentUser?.phone ? 10 : 0) +
        Math.min(completedJobs * 10, 30) +
        (reviews.length > 0
          ? Math.round((rating / 5) * 35)
          : 0);

      setTrustScore(Math.min(calculatedTrust, 100));
    } catch (err) {
      setError(
        err.message || "Unable to load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [workerId, currentUser]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const openJob = (job) => {
    localStorage.setItem(
      "workflex_selected_job",
      JSON.stringify(job)
    );

    navigate("/seeker/job-details");
  };

 
const navigationItems = [
  {
    label: "Dashboard",
    path: "/seeker/dashboard",
    icon: BriefcaseBusiness,
  },
  {
    label: "Find Jobs",
    path: "/seeker/find-jobs",
    icon: Search,
  },
  {
    label: "AI Center",
    path: "/ai",
    icon: Sparkles,
  },
  {
    label: "My Profile",
    path: "/seeker/profile",
    icon: User,
  },
  {
    label: "Applications",
    path: "/seeker/applications",
    icon: FileText,
  },
  {
    label: "Saved Jobs",
    path: "/seeker/saved-jobs",
    icon: Bookmark,
  },
  {
    label: "My Reviews",
    path: "/seeker/reviews",
    icon: Star,
  },
  {
    label: "Work History",
    path: "/seeker/work-history",
    icon: Clock,
  },
  {
    label: "Trust Center",
    path: "/seeker/trust",
    icon: ShieldCheck,
  },
  {
    label: "Reports",
    path: "/seeker/reports",
    icon: Flag,
  },
  {
    label: "Settings",
    path: "/seeker/settings",
    icon: Settings,
  },
];
const formatSalary = (job) => {
  const min = Number(job.minSalary || 0);
  const max = Number(job.maxSalary || 0);

  if (min && max) {
    return `₹${min.toLocaleString("en-IN")} – ₹${max.toLocaleString("en-IN")}`;
  }

  if (min || max) {
    return `₹${(min || max).toLocaleString("en-IN")}`;
  }

  if (job.pay) {
    return `₹${Number(job.pay).toLocaleString("en-IN")}`;
  }

  return "Salary not specified";
};


  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
       <div className="dashboard-header">
  <div>
    <span className="dashboard-badge">
      <ShieldCheck size={15} />
      WORKER DASHBOARD
    </span>

    <h1>
      Welcome, {currentUser?.name || "Worker"} 👋
    </h1>

    <p>
      Find trusted short-term work opportunities that match
      your skills.
    </p>
  </div>

  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
    <NotificationBell />

    <div className="dashboard-trust">
      <ShieldCheck size={22} />

      <div>
        <strong>Trust Score</strong>
        <span>{loading ? "..." : `${trustScore}%`}</span>
      </div>
    </div>

    <button
      className="dashboard-logout-btn"
      onClick={handleLogout}
    >
      <LogOut size={17} />
      Logout
    </button>
  </div>
</div>

        <nav className="dashboard-nav">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`dashboard-nav-item ${
                  item.path === "/seeker/dashboard" ? "active" : ""
                }`}
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {error && (
          <div className="dashboard-section">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <AlertCircle size={20} />
              <p>{error}</p>
            </div>

            <button
              className="dashboard-outline-btn"
              onClick={loadDashboard}
              style={{ marginTop: "12px" }}
            >
              Try Again
            </button>
          </div>
        )}

        <div className="dashboard-stats">
          <div className="dashboard-stat">
            <BriefcaseBusiness size={24} />

            <div>
              <span>Available Jobs</span>
              <strong>
                {loading ? "..." : availableJobs}
              </strong>
            </div>
          </div>

          <div className="dashboard-stat">
            <FileText size={24} />

            <div>
              <span>Applications</span>
              <strong>
                {loading ? "..." : applicationCount}
              </strong>
            </div>
          </div>

          <div className="dashboard-stat">
            <Star size={24} />

            <div>
              <span>Average Rating</span>
              <strong>
                {loading ? "..." : averageRating}
              </strong>
            </div>
          </div>

          <div className="dashboard-stat">
            <MapPin size={24} />

            <div>
              <span>Location</span>
              <strong>
                {currentUser?.location || "Not added"}
              </strong>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <span>AI JOB RECOMMENDATIONS</span>
              <h2>Find Your Next Opportunity</h2>
              <p>
                Jobs are ranked using your skills and location.
              </p>
            </div>

            <Link
              to="/seeker/find-jobs"
              className="dashboard-outline-btn"
            >
              View All Jobs
            </Link>
          </div>

          <div className="dashboard-job-grid">
            {loading ? (
              <div className="empty-state">
                <LoaderCircle size={25} className="spin" />
                <p>Finding jobs that match your profile...</p>
              </div>
            ) : matchedJobs.length === 0 ? (
              <div className="empty-state">
                <BriefcaseBusiness size={32} />
                <h3>No Matching Jobs Found</h3>
                <p>
                  Try updating your skills and location or browse all
                  available jobs.
                </p>

                <Link
                  to="/seeker/find-jobs"
                  className="dashboard-primary-btn"
                >
                  Browse Jobs
                </Link>
              </div>
            ) : (
              
matchedJobs.slice(0, 6).map(({ job, match }) => (
  <div
    className="dashboard-job-card"
    key={job._id}
  >
    <div className="job-card-top">
      <div className="job-company-icon">
        <BriefcaseBusiness size={20} />
      </div>

      <span className="match-badge">
        {match?.score ?? 0}% Match
      </span>
    </div>

    <h3 className="job-card-title">
      {job.title || "Job Opportunity"}
    </h3>

    <div className="job-card-company">
      <Building2 size={15} />
      <span>Posted by</span>
      <span className="job-company-link">
        {job.company || "WorkFlex Employer"}
      </span>
    </div>

    <div className="job-card-meta">
      <span>
        <MapPin size={15} />
        {job.location || "Location not specified"}
      </span>

      <span>
        <Star size={15} />
        {job.rating || "New"}
      </span>
    </div>

    <div className="job-card-salary">
      {formatSalary(job)}
    </div>

    {Array.isArray(job.skills) && job.skills.length > 0 && (
      <div className="job-card-skills">
        {job.skills.slice(0, 4).map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
    )}

    <button
      className="dashboard-primary-btn"
      onClick={() => openJob(job)}
    >
      View Job
    </button>
  </div>
))
  
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkerDashboard;
