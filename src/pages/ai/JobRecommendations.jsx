
import "./JobRecommendations.css";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  Sparkles,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import jobApi from "../../services/api/jobApi";
import { useAuth } from "../../context/AuthContext";

import { getJobRecommendations } from "../../services/ai/recommendationService";

function JobRecommendations() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      setError("");

    const response = await jobApi.getAllJobs();

     const jobList = Array.isArray(response)
  ? response
  : Array.isArray(response?.jobs)
    ? response.jobs
    : [];

      const workerProfile = currentUser || {};

      const recommendations = getJobRecommendations(
        workerProfile,
        jobList
      );

      setJobs(recommendations);
    } catch (err) {
      console.error("Job recommendation error:", err);
      setError("Unable to load job recommendations right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

       const response = await jobApi.getAllJobs();

        const jobList = Array.isArray(response)
          ? response
          : Array.isArray(response?.jobs)
            ? response.jobs
            : Array.isArray(response?.data?.jobs)
              ? response.data.jobs
              : Array.isArray(response?.data)
                ? response.data
                : [];

        const recommendations = getJobRecommendations(
          currentUser || {},
          jobList
        );

        if (active) {
          setJobs(recommendations);
        }
      } catch (err) {
        console.error("Job recommendation error:", err);

        if (active) {
          setError("Unable to load job recommendations right now.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [currentUser]);

  const openJob = (job) => {
    localStorage.setItem(
      "workflex_selected_job",
      JSON.stringify(job)
    );

    navigate("/seeker/job-details");
  };

  return (
    <main className="job-recommendations-page">
      <button
        type="button"
        className="ai-back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <header className="ai-page-header">
        <Sparkles size={30} />
        <h1>AI Job Recommendations</h1>
        <p>
          Discover job opportunities ranked according to your
          skills, location and preferred job category.
        </p>
      </header>

      <div className="ai-recommendation-intro">
        <Sparkles size={20} />
        <div>
          <h3>Smart Job Matching</h3>
          <p>
            WorkFlex compares your profile with available job
            requirements to find suitable opportunities.
          </p>
        </div>
      </div>

      {loading ? (
        <p>Analyzing your profile and finding suitable jobs...</p>
      ) : error ? (
        <div className="ai-empty-state" role="alert">
          <AlertCircle size={30} />
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button type="button" onClick={loadRecommendations}>
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="ai-empty-state">
          <Briefcase size={35} />
          <h2>No matching jobs found</h2>
          <p>
            Try adding your skills, location and preferred category
            to your worker profile.
          </p>
          <button
            type="button"
            onClick={() => navigate("/seeker/profile")}
          >
            Update Profile
          </button>
        </div>
      ) : (
        <>
          <div className="ai-results-heading">
            <h2>Recommended Opportunities</h2>
            <span>{jobs.length} jobs found</span>
          </div>

          <section className="ai-recommendation-list">
            {jobs.map((job, index) => {
              const match = job.matchDetails || {};

              return (
                <article
                  className="ai-recommendation-card"
                  key={job._id || job.id || index}
                >
                  <div className="ai-recommendation-content">
                    <h2>{job.title || "Untitled Job"}</h2>

                    <p>
                      {job.company ||
                        job.companyName ||
                        "Company"}
                    </p>

                    <span>
                      <MapPin size={15} />
                      {job.location || "Location not provided"}
                    </span>

                    <span>
                      <Briefcase size={15} />
                      {job.jobType ||
                        job.duration ||
                        "Short-term opportunity"}
                    </span>

                    <div className="ai-match-skills">
                      <h4>Matching Skills</h4>

                      {match.matchingSkills?.length > 0 ? (
                        <div>
                          {match.matchingSkills.map((skill) => (
                            <span key={skill}>
                              <CheckCircle size={13} />
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p>No matching skills identified yet.</p>
                      )}
                    </div>

                    {match.missingSkills?.length > 0 && (
                      <div className="ai-missing-skills">
                        <h4>Skills to Improve</h4>
                        <p>
                          {match.missingSkills.join(", ")}
                        </p>
                      </div>
                    )}

                    {match.reasons?.length > 0 && (
                      <div className="ai-match-reasons">
                        <h4>Why this job is recommended</h4>

                        {match.reasons.map((reason, reasonIndex) => (
                          <p key={reasonIndex}>
                            <CheckCircle size={14} />
                            {reason}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="ai-match-score">
                    <span>Match Score</span>
                    <strong>{match.score ?? 0}%</strong>

                    <span className="ai-match-label">
                      {match.label || "Match"}
                    </span>

                    <button
                      type="button"
                      onClick={() => openJob(job)}
                    >
                      View Job
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      <p className="ai-powered-note">
        <Sparkles size={14} />
        Recommendations use WorkFlex's rule-based matching system.
      </p>
    </main>
  );
}

export default JobRecommendations;
