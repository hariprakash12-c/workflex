
import { useCallback, useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  MapPin,
  Users,
  Pencil,
  Trash2,
  CheckCircle,
  IndianRupee,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function ManageJobs() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState({});

  const employerId = currentUser?._id || currentUser?.id;

  const loadJobs = useCallback(async () => {
    if (!employerId) {
      setError("Please log in again to manage your jobs.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
  `${API_URL}/employer/jobs/${employerId}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your jobs.");
      }

      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load jobs error:", err);
      setError(err.message || "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [employerId]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const getJobId = (job) => job._id || job.id;

  const markJobCompleted = async (job) => {
    const jobId = getJobId(job);

    const confirmed = window.confirm(
      "Are you sure you want to mark this job as Completed?"
    );

    if (!confirmed) return;

    setProcessing((previous) => ({
      ...previous,
      [jobId]: true,
    }));

    try {
      // Get the latest applications from the backend.
     const response = await fetch(
  `${API_URL}/applications/employer/${employerId}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to check job applications."
        );
      }

      const applications = Array.isArray(data) ? data : [];

      const relatedApplications = applications.filter((application) => {
        const applicationJobId =
          typeof application.jobId === "object"
            ? application.jobId?._id
            : application.jobId;

        return String(applicationJobId) === String(jobId);
      });

      const unfinishedApplications = relatedApplications.filter(
        (application) =>
          application.status === "Pending" ||
          application.status === "Accepted"
      );

      if (unfinishedApplications.length > 0) {
        alert(
          "This job cannot be completed yet. Resolve all Pending or Accepted applications first."
        );
        return;
      }

    const completeResponse = await fetch(
  `${API_URL}/employer/jobs/complete/${jobId}`,
  {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);

      const result = await completeResponse.json();

      if (!completeResponse.ok) {
        throw new Error(
          result.message || "Unable to complete this job."
        );
      }

      setJobs((previous) =>
        previous.map((item) =>
          String(getJobId(item)) === String(jobId)
            ? { ...item, status: "Completed" }
            : item
        )
      );

      alert("Job marked as Completed.");
    } catch (err) {
      console.error("Complete job error:", err);
      alert(err.message || "Unable to complete this job.");
    } finally {
      setProcessing((previous) => ({
        ...previous,
        [jobId]: false,
      }));
    }
  };

  const deleteJob = async (job) => {
    const jobId = getJobId(job);

    if (job.status === "Completed") {
      alert("Completed jobs cannot be deleted from this page.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?`
    );

    if (!confirmed) return;

    setProcessing((previous) => ({
      ...previous,
      [jobId]: true,
    }));

    try {
    const response = await fetch(
  `${API_URL}/employer/jobs/delete/${jobId}`,
  {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete this job.");
      }

      setJobs((previous) =>
        previous.filter(
          (item) => String(getJobId(item)) !== String(jobId)
        )
      );

      alert("Job deleted successfully.");
    } catch (err) {
      console.error("Delete job error:", err);
      alert(err.message || "Unable to delete this job.");
    } finally {
      setProcessing((previous) => ({
        ...previous,
        [jobId]: false,
      }));
    }
  };

  const editJob = (job) => {
    localStorage.setItem("workflex_edit_job", JSON.stringify(job));
    navigate("/employer/post-job");
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <BriefcaseBusiness size={15} />
              MANAGE JOBS
            </span>

            <h1>Manage Jobs</h1>
            <p>View and manage your posted job opportunities.</p>
          </div>
        </div>

        <div className="dashboard-section">
          {loading ? (
            <p>Loading your jobs...</p>
          ) : error ? (
            <div>
              <p>{error}</p>
              <button type="button" onClick={loadJobs}>
                Try Again
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div>
              <BriefcaseBusiness size={32} />
              <h3>No jobs posted yet</h3>
              <p>Your published jobs will appear here.</p>
              <button
                type="button"
                onClick={() => navigate("/employer/post-job")}
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            jobs.map((job) => {
              const jobId = getJobId(job);
              const isCompleted = job.status === "Completed";
              const isProcessing = Boolean(processing[jobId]);

              return (
                <div className="manage-job-card" key={jobId}>
                  <div className="manage-job-main">
                    <div className="job-company-icon">
                      <BriefcaseBusiness size={22} />
                    </div>

                    <div className="manage-job-info">
                      <h3>{job.title}</h3>

                      <p>{job.company || "WorkFlex Employer"}</p>

                      <p>
                        {job.category || "Short-Term Job Opportunity"}
                      </p>

                      <div className="job-card-meta">
                        <span>
                          <MapPin size={15} />
                          {job.location || "Location not provided"}
                        </span>

                        <span>
                          <Users size={15} />
                          {job.workers || 1} Workers Required
                        </span>
                      </div>

                      <div className="job-card-salary">
                        <IndianRupee size={15} />
                        {job.minSalary ?? "Not specified"} – ₹
                        {job.maxSalary ?? "Not specified"}
                      </div>

                      {job.skills?.length > 0 && (
                        <p>
                          Skills:{" "}
                          {Array.isArray(job.skills)
                            ? job.skills.join(", ")
                            : job.skills}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="manage-job-actions">
                    <span
                      className={
                        isCompleted
                          ? "job-active-status completed"
                          : "job-active-status"
                      }
                    >
                      {job.status || "Active"}
                    </span>

                    {!isCompleted && (
                      <button
                        type="button"
                        className="applicant-accept"
                        disabled={isProcessing}
                        onClick={() => markJobCompleted(job)}
                      >
                        <CheckCircle size={16} />
                        {isProcessing
                          ? "Please wait..."
                          : "Mark as Completed"}
                      </button>
                    )}

                    <button
                      type="button"
                      className="save-job-btn"
                      title="Edit Job"
                      disabled={isCompleted || isProcessing}
                      onClick={() => editJob(job)}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="save-job-btn delete-job-btn"
                      title="Delete Job"
                      disabled={isCompleted || isProcessing}
                      onClick={() => deleteJob(job)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageJobs;
