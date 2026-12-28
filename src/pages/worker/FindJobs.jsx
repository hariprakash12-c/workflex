
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Star,
  Bookmark,
  Building2,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

const getJobId = (job) => String(job?._id || job?.id || "");

function FindJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [locationText, setLocationText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSavedJobs = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem("workflex_saved_jobs") || "[]"
        );

        setSavedJobs(Array.isArray(saved) ? saved : []);
      } catch {
        setSavedJobs([]);
      }
    };

    const loadJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/jobs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load jobs.");
        }

        if (!Array.isArray(data)) {
          throw new Error("Invalid job data received from server.");
        }

        const activeJobs = data.filter(
          (job) =>
            job.status !== "Completed" &&
            job.status !== "completed"
        );

        setJobs(activeJobs);
        localStorage.setItem(
          "workflex_jobs",
          JSON.stringify(activeJobs)
        );
      } catch (err) {
        setError(
          err.message || "Unable to load jobs. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSavedJobs();
    loadJobs();
  }, []);

  const toggleSave = (job) => {
    const jobId = getJobId(job);

    if (!jobId) {
      setError("This job cannot be saved because its ID is missing.");
      return;
    }

    const alreadySaved = savedJobs.some(
      (saved) => getJobId(saved) === jobId
    );

    const updatedJobs = alreadySaved
      ? savedJobs.filter(
          (saved) => getJobId(saved) !== jobId
        )
      : [...savedJobs, job];

    setSavedJobs(updatedJobs);

    localStorage.setItem(
      "workflex_saved_jobs",
      JSON.stringify(updatedJobs)
    );
  };

  const filteredJobs = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    const location = locationText.trim().toLowerCase();

    return jobs.filter((job) => {
      const skills = Array.isArray(job.skills)
        ? job.skills
        : [];

      const searchableValues = [
        job.title,
        job.company,
        job.description,
        ...skills,
      ];

      const matchesSearch =
        !search ||
        searchableValues.some((value) =>
          String(value || "").toLowerCase().includes(search)
        );

      const matchesLocation =
        !location ||
        String(job.location || "")
          .toLowerCase()
          .includes(location);

      return matchesSearch && matchesLocation;
    });
  }, [jobs, searchText, locationText]);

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
              <BriefcaseBusiness size={15} />
              JOB MARKETPLACE
            </span>

            <h1>Find Your Next Job</h1>

            <p>
              Discover short-term job opportunities across different
              skill levels.
            </p>
          </div>
        </div>

        <div className="job-search-box">
          <div className="job-search-input">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search jobs, skills or companies..."
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value)
              }
            />
          </div>

          <div className="job-search-input">
            <MapPin size={20} />

            <input
              type="text"
              placeholder="Enter location..."
              value={locationText}
              onChange={(event) =>
                setLocationText(event.target.value)
              }
            />
          </div>

          <button
            className="dashboard-primary-btn"
            onClick={() => {
              setSearchText(searchText.trim());
              setLocationText(locationText.trim());
            }}
          >
            <Search size={17} />
            Search Jobs
          </button>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Available Jobs</h2>
              <p>
                {loading
                  ? "Loading available jobs..."
                  : `${filteredJobs.length} jobs found`}
              </p>
            </div>
          </div>

          {error && (
            <div className="empty-state">
              <AlertCircle size={24} />
              <p>{error}</p>

              <button
                className="dashboard-outline-btn"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          )}

          {loading ? (
            <div className="empty-state">
              <LoaderCircle size={25} className="spin" />
              <p>Loading available jobs...</p>
            </div>
          ) : !error && filteredJobs.length === 0 ? (
            <div className="empty-state">
              <BriefcaseBusiness size={35} />
              <h3>No Matching Jobs Found</h3>
              <p>
                Try another search term or location. New jobs will
                appear here when companies post them.
              </p>
            </div>
          ) : (
            <div className="dashboard-job-grid">
              {filteredJobs.map((job) => {
                const jobId = getJobId(job);

                const isSaved = savedJobs.some(
                  (saved) => getJobId(saved) === jobId
                );

                return (
                  <div
                    className="dashboard-job-card"
                    key={jobId}
                  >
                    <div className="job-card-top">
                      <div className="job-company-icon">
                        <BriefcaseBusiness size={20} />
                      </div>

                      <div className="job-card-actions">
                        <button
                          type="button"
                          className={`save-job-btn ${
                            isSaved ? "saved" : ""
                          }`}
                          title={
                            isSaved
                              ? "Remove saved job"
                              : "Save job"
                          }
                          aria-label={
                            isSaved
                              ? "Remove saved job"
                              : "Save job"
                          }
                          onClick={() => toggleSave(job)}
                        >
                          <Bookmark
                            size={18}
                            fill={
                              isSaved ? "currentColor" : "none"
                            }
                          />
                        </button>
                      </div>
                    </div>

                    <h3 className="job-card-title">
                      {job.title || "Job Opportunity"}
                    </h3>

                    <div className="job-card-company">
                      <Building2 size={15} />

                      <span>Posted by</span>

                      <button
                        type="button"
                        className="job-company-link"
                        onClick={() =>
                          openJob(job, "/seeker/company-details")
                        }
                      >
                        {job.company || "WorkFlex Employer"}
                      </button>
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

                    {Array.isArray(job.skills) &&
                      job.skills.length > 0 && (
                        <div className="job-card-skills">
                          {job.skills.slice(0, 4).map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      )}

                   <div className="job-card-bottom-actions">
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
    <Building2 size={16} />
    View Company
  </button>
</div>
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

export default FindJobs;
