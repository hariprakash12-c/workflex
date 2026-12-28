
import { useEffect, useState } from "react";
import {
  Building2,
  LogOut,
  BriefcaseBusiness,
  Users,
  Star,
  ShieldCheck,
  Plus,
  MapPin,
  Flag,
  Settings,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "../../components/common/NotificationBell";
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
function EmployerDashboard() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const employerId = currentUser?._id || currentUser?.id;
  console.log("Employer ID:", employerId);
console.log("Current User:", currentUser);

  const companyName =
    currentUser?.companyName ||
    currentUser?.name ||
    currentUser?.fullName ||
    "Company";

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!employerId) {
        setLoading(false);
        return;
      }

      try {
       const endpoints = [
  `${API_URL}/employer/jobs/${employerId}`,
  `${API_URL}/applications/employer/${employerId}`,
  `${API_URL}/reviews/employer/${employerId}`,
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
          responses.map(async (response) =>
            response.ok ? response.json() : []
          )
        );

        const [jobsData, applicationsData, reviewsData] = results;

        setJobs(Array.isArray(jobsData) ? jobsData : []);
        setApplications(
          Array.isArray(applicationsData) ? applicationsData : []
        );
        setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [employerId]);

  const activeJobs = jobs.filter(
    (job) => job.status === "Active"
  );

  const completedJobs = jobs.filter(
    (job) => job.status === "Completed"
  );

  const companyRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getApplicantCount = (jobId) =>
    applications.filter((application) => {
      const applicationJobId =
        application.jobId?._id ||
        application.jobId ||
        application.job?._id;

      return String(applicationJobId) === String(jobId);
    }).length;

  const navItems = [
    {
      label: "Dashboard",
      path: "/employer/dashboard",
      icon: BriefcaseBusiness,
      active: true,
    },
    {
      label: "Post Job",
      path: "/employer/post-job",
      icon: Plus,
      clearEdit: true,
    },
    {
      label: "Manage Jobs",
      path: "/employer/manage-jobs",
      icon: BriefcaseBusiness,
    },
    {
      label: "Applicants",
      path: "/employer/applicants",
      icon: Users,
    },
    {
      label: "Company Profile",
      path: "/employer/profile",
      icon: Building2,
    },
    {
      label: "Workplace",
      path: "/employer/workplace",
      icon: MapPin,
    },
    {
      label: "Trust Center",
      path: "/employer/trust",
      icon: ShieldCheck,
    },
    {
      label: "Reviews",
      path: "/employer/reviews",
      icon: Star,
    },
    {
      label: "Reports",
      path: "/employer/reports",
      icon: Flag,
    },
    {
      label: "Settings",
      path: "/employer/settings",
      icon: Settings,
    },
  ];

  const stats = [
    {
      label: "Active Jobs",
      value: activeJobs.length,
      icon: BriefcaseBusiness,
    },
    {
      label: "Total Applicants",
      value: applications.length,
      icon: Users,
    },
    {
      label: "Company Rating",
      value: companyRating,
      icon: Star,
      description: `${reviews.length} Worker Reviews`,
    },
    {
      label: "Completed Jobs",
      value: completedJobs.length,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Building2 size={15} />
              COMPANY DASHBOARD
            </span>

            <h1>Welcome, {companyName}</h1>
            <p>Manage your jobs, applicants and company trust.</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
  <NotificationBell />

  <button
    className="dashboard-outline-btn"
    onClick={handleLogout}
  >
    <LogOut size={17} />
    Logout
  </button>
</div>
        </div>

        {/* Dashboard Navigation */}
        <div className="dashboard-nav">
          {navItems.map(({ label, path, icon: Icon, active, clearEdit }) => (
            <Link
              key={path}
              to={path}
              className={`dashboard-nav-item ${active ? "active" : ""}`}
              onClick={
                clearEdit
                  ? () => localStorage.removeItem("workflex_edit_job")
                  : undefined
              }
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </div>

        {/* Dashboard Statistics */}
        <div className="dashboard-stats">
          {stats.map(({ label, value, icon: Icon, description }) => (
            <div className="dashboard-stat-card" key={label}>
              <div className="dashboard-stat-icon">
                <Icon size={22} />
              </div>

              <div>
                <strong>{loading ? "..." : value}</strong>
                <span>{label}</span>

                {description && (
                  <p>{loading ? "..." : description}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Recent Jobs */}
        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Recent Jobs</h2>
              <p>Manage your recently posted opportunities.</p>
            </div>

            <button
              className="dashboard-primary-btn"
              onClick={() => navigate("/employer/post-job")}
            >
              <Plus size={17} />
              Post New Job
            </button>
          </div>

          {loading ? (
            <p>Loading your jobs...</p>
          ) : jobs.length === 0 ? (
            <div className="dashboard-empty-state">
              <BriefcaseBusiness size={35} />
              <h3>No jobs posted yet</h3>
              <p>
                Post your first job to start receiving applications.
              </p>

              <button
                className="dashboard-primary-btn"
                onClick={() => navigate("/employer/post-job")}
              >
                <Plus size={17} />
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="dashboard-job-grid">
              {jobs.slice(0, 6).map((job) => {
                const jobId = job._id || job.id;
                const applicantCount = getApplicantCount(jobId);

                return (
                  <div
                    className="dashboard-job-card"
                    key={jobId}
                  >
                    <div className="job-card-top">
                      <div className="job-company-icon">
                        <BriefcaseBusiness size={20} />
                      </div>

                      <span className="match-badge">
                        {job.status || "Active"}
                      </span>
                    </div>

                    <h3>{job.title || "Untitled Job"}</h3>
                    <p>{job.company || companyName}</p>

                    <div className="job-card-meta">
                      <span>
                        <MapPin size={15} />
                        {job.location || "Location not provided"}
                      </span>

                      <span>
                        <Users size={15} />
                        {applicantCount} Applicants
                      </span>
                    </div>

                    <div className="job-card-salary">
                      {job.minSalary || job.maxSalary
                        ? `₹${job.minSalary || 0} – ₹${
                            job.maxSalary || job.minSalary
                          }`
                        : "Salary not specified"}
                    </div>

                    <button
                      className="dashboard-primary-btn"
                      onClick={() =>
                        navigate("/employer/manage-jobs")
                      }
                    >
                      Manage Job
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default EmployerDashboard;
