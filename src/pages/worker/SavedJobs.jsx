
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bookmark,
  MapPin,
  BriefcaseBusiness,
  Building2,
  LoaderCircle,
  Trash2,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

const getJobId = (job) => String(job?._id || job?.id || "");

function SavedJobs() {
  const navigate = useNavigate();

  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSavedJobs = async () => {
      const storedJobs = [];

      try {
        const parsed = JSON.parse(
          localStorage.getItem("workflex_saved_jobs") || "[]"
        );

        const availableJobs = Array.isArray(parsed) ? parsed : [];
        storedJobs.push(...availableJobs);
      } catch {
        // Keep the saved-job list empty for malformed browser storage.
      }

      try {
        const response = await fetch(`${API_URL}/jobs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load latest jobs.");
        }

        const latestJobs = Array.isArray(data) ? data : [];

        const availableSavedJobs = storedJobs
          .map((savedJob) => {
            const latestJob = latestJobs.find(
              (job) => getJobId(job) === getJobId(savedJob)
            );

            return latestJob || null;
          })
          .filter(
            (job) =>
              job &&
              job.status !== "Completed" &&
              job.status !== "completed"
          );

        setSavedJobs(availableSavedJobs);

        localStorage.setItem(
          "workflex_saved_jobs",
          JSON.stringify(availableSavedJobs)
        );
      } catch (err) {
        setSavedJobs(storedJobs);
        setError(
          `Showing saved information from this browser. ${err.message}`
        );
      } finally {
        setLoading(false);
      }
    };

    loadSavedJobs();
  }, []);

  const removeSavedJob = (jobId) => {
    const updatedJobs = savedJobs.filter(
      (job) => getJobId(job) !== String(jobId)
    );

    setSavedJobs(updatedJobs);

    localStorage.setItem(
      "workflex_saved_jobs",
      JSON.stringify(updatedJobs)
    );
  };

  const openJob = (job, path = "/seeker/job-details") => {
    localStorage.setItem(
      "workflex_selected_job",
      JSON.stringify(job)
    );

    navigate(path);
  };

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
              <Bookmark size={15} />
              SAVED JOBS
            </span>

            <h1>Saved Jobs</h1>

            <p>
              Keep track of job opportunities you want to apply for later.
            </p>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Your Saved Opportunities</h2>
              <p>
                {savedJobs.length} saved job
                {savedJobs.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {error && (
            <p className="dashboard-message">{error}</p>
          )}

          {loading ? (
            <div className="empty-state">
              <LoaderCircle size={25} className="spin" />
              <p>Loading your saved jobs...</p>
            </div>
          ) : savedJobs.length === 0 ? (
            <div className="empty-state">
              <Bookmark size={35} />

              <h3>No Saved Jobs Yet</h3>

              <p>
                Save interesting jobs from Find Jobs and they will
                appear here.
              </p>

              <button
                className="dashboard-primary-btn"
                onClick={() => navigate("/seeker/find-jobs")}
              >
                Find Jobs
              </button>
            </div>
          ) : (
            <div className="dashboard-job-grid">
              {savedJobs.map((job) => (
                <div
                  className="dashboard-job-card"
                  key={getJobId(job)}
                >
                  <div className="job-card-top">
                    <div className="job-company-icon">
                      <BriefcaseBusiness size={20} />
                    </div>

                    <button
                      type="button"
                      className="save-job-btn saved"
                      onClick={() => removeSavedJob(getJobId(job))}
                      title="Remove from saved jobs"
                      aria-label="Remove saved job"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <h3 className="job-card-title">
                    {job.title || "Job Opportunity"}
                  </h3>

                  <div className="job-card-company">
                    <Building2 size={15} />
                    <span>
                      {job.company || "WorkFlex Employer"}
                    </span>
                  </div>

                  <div className="job-card-meta">
                    <span>
                      <MapPin size={15} />
                      {job.location || "Location not specified"}
                    </span>
                  </div>

                  <div className="job-card-salary">
                    {formatSalary(job)}
                  </div>

                  <button
                    type="button"
                    className="dashboard-primary-btn"
                    onClick={() => openJob(job)}
                  >
                    View Job
                  </button>

                  <button
                    type="button"
                    className="dashboard-outline-btn"
                    onClick={() =>
                      openJob(job, "/seeker/company-details")
                    }
                  >
                    View Company
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SavedJobs;
