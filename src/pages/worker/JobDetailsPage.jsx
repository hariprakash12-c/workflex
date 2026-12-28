
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  Star,
  ShieldCheck,
  IndianRupee,
  Users,
  CheckCircle,
  LoaderCircle,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function JobDetailsPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [job, setJob] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("workflex_selected_job") || "null"
      );
    } catch {
      return null;
    }
  });

  const [companyRating, setCompanyRating] = useState("0.0");
  const [reviewCount, setReviewCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const jobId = job?._id || job?.id;
  const workerId = currentUser?._id || currentUser?.id;

  useEffect(() => {
    if (!jobId) {
      setLoading(false);
      setError("No job selected. Please choose a job first.");
      return;
    }

    let cancelled = false;

    const loadJobDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/jobs/${jobId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load job details."
          );
        }

        if (cancelled) return;

        const latestJob = data.job || data;

        setJob(latestJob);

        localStorage.setItem(
          "workflex_selected_job",
          JSON.stringify(latestJob)
        );
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load job details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadJobDetails();

    return () => {
      cancelled = true;
    };
  }, [jobId]);

  useEffect(() => {
    if (!job?.employerId) return;

    let cancelled = false;

    const loadCompanyReviews = async () => {
      try {
        const employerId =
          typeof job.employerId === "object"
            ? job.employerId._id || job.employerId.id
            : job.employerId;

        if (!employerId) return;

        const response = await fetch(
          `${API_URL}/reviews/employer/${employerId}`
        );

        const data = await response.json();

        if (!response.ok) return;

        const reviews = Array.isArray(data) ? data : [];

        if (cancelled) return;

        setReviewCount(reviews.length);

        if (reviews.length > 0) {
          const average =
            reviews.reduce(
              (total, review) =>
                total + Number(review.rating || 0),
              0
            ) / reviews.length;

          setCompanyRating(average.toFixed(1));
        } else {
          setCompanyRating("0.0");
        }
      } catch {
        if (!cancelled) {
          setCompanyRating("0.0");
          setReviewCount(0);
        }
      }
    };

    loadCompanyReviews();

    return () => {
      cancelled = true;
    };
  }, [job?.employerId]);

  useEffect(() => {
    if (!jobId || !workerId) return;

    let cancelled = false;

    const checkApplication = async () => {
      try {
       const response = await fetch(
  `${API_URL}/applications/worker/${workerId}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);
        const data = await response.json();

        if (!response.ok) return;

        const applications = Array.isArray(data) ? data : [];

        const found = applications.some((application) => {
          const applicationJobId =
            application.jobId?._id ||
            application.jobId?.id ||
            application.jobId;

          return String(applicationJobId) === String(jobId);
        });

        if (!cancelled) {
          setAlreadyApplied(found);
        }
      } catch {
        // Application status will be checked again when the user applies.
      }
    };

    checkApplication();

    return () => {
      cancelled = true;
    };
  }, [jobId, workerId]);

  const formatSalary = () => {
    const min = Number(job?.minSalary || 0);
    const max = Number(job?.maxSalary || 0);

    if (min && max) {
      return `₹${min.toLocaleString("en-IN")} – ₹${max.toLocaleString("en-IN")}`;
    }

    if (min || max) {
      return `₹${(min || max).toLocaleString("en-IN")}`;
    }

    if (job?.pay) {
      return `₹${Number(job.pay).toLocaleString("en-IN")}`;
    }

    return "Not specified";
  };

  const handleApply = async () => {
    if (!currentUser || !workerId) {
      navigate("/login");
      return;
    }

    if (!jobId) {
      setError("Job information is missing.");
      return;
    }

    if (alreadyApplied) {
      setMessage("You have already applied for this job.");
      return;
    }

    if (
      job.status === "Completed" ||
      job.status === "completed"
    ) {
      setError("This job is completed and is no longer accepting applications.");
      return;
    }

    try {
      setApplying(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/applications`,
        {
          method: "POST",
         headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
},
          body: JSON.stringify({
            jobId,
            workerId,
            message: "",
          }),
        }
      );

      const data = await response.json();

      if (response.status === 409) {
        setAlreadyApplied(true);
        setMessage("You have already applied for this job.");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to submit your application."
        );
      }

      setAlreadyApplied(true);

      setMessage("Your application was submitted successfully.");

      navigate("/seeker/applications", {
        state: {
          applicationSubmitted: true,
          jobTitle: job.title,
        },
      });
    } catch (err) {
      setError(
        err.message || "Unable to submit your application."
      );
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <div className="empty-state">
            <LoaderCircle size={26} className="spin" />
            <p>Loading job details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <div className="empty-state">
            <AlertCircle size={30} />
            <h2>Job Details Unavailable</h2>
            <p>{error}</p>

            <button
              className="dashboard-primary-btn"
              onClick={() => navigate("/seeker/find-jobs")}
            >
              Back to Find Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!job) return null;

  const skills = Array.isArray(job.skills) ? job.skills : [];

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <button
          type="button"
          className="dashboard-outline-btn"
          onClick={() => navigate("/seeker/find-jobs")}
          style={{ marginBottom: "18px" }}
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </button>

        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <BriefcaseBusiness size={15} />
              JOB DETAILS
            </span>

            <h1>{job.title || "Job Opportunity"}</h1>

            <p>
              Review the job and company information before applying.
            </p>
          </div>
        </div>

        {error && (
          <div className="empty-state">
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="empty-state">
            <p>{message}</p>
          </div>
        )}

        <div className="dashboard-section job-details-main">
          <div className="job-details-top">
            <div className="job-company-icon">
              <BriefcaseBusiness size={25} />
            </div>

            <div>
              <h2>{job.title}</h2>
              <p>{job.company || "WorkFlex Employer"}</p>
            </div>

            <span className="match-badge">
              {reviewCount} Company Review
              {reviewCount === 1 ? "" : "s"}
            </span>
          </div>

          <div className="job-details-meta">
            <div>
              <MapPin size={18} />
              <span>{job.location || "Location not specified"}</span>
            </div>

            <div>
              <IndianRupee size={18} />
              <span>{formatSalary()}</span>
            </div>

            <div>
              <Users size={18} />
              <span>
                {job.workers || "Not specified"} Workers Required
              </span>
            </div>

            <div>
              <Star size={18} />
              <span>
                Company Rating: {companyRating}
              </span>
            </div>
          </div>

          <div className="job-details-section">
            <h3>Job Description</h3>
            <p>
              {job.description || "No job description provided."}
            </p>
          </div>

          <div className="job-details-section">
            <h3>Required Skills</h3>

            <div className="job-skill-list">
              {skills.length > 0 ? (
                skills.map((skill, index) => (
                  <span key={`${skill}-${index}`}>{skill}</span>
                ))
              ) : (
                <span>No specific skills listed</span>
              )}
            </div>
          </div>

          <div className="job-details-trust">
            <ShieldCheck size={24} />

            <div>
              <strong>Company Information</strong>

              <p>
                Review the company details and feedback before
                applying. WorkFlex does not treat a company profile
                as independently verified unless verification is
                actually completed.
              </p>
            </div>

            <CheckCircle size={20} />
          </div>

          <button
            type="button"
            className="dashboard-primary-btn job-apply-btn"
            disabled={
              applying ||
              alreadyApplied ||
              job.status === "Completed" ||
              job.status === "completed"
            }
            onClick={handleApply}
          >
            {applying ? (
              <>
                <LoaderCircle size={18} />
                Submitting...
              </>
            ) : alreadyApplied ? (
              "Already Applied"
            ) : job.status === "Completed" ||
              job.status === "completed" ? (
              "Job Completed"
            ) : (
              "Apply for This Job"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default JobDetailsPage;
