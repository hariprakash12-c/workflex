
import { useEffect, useState } from "react";
import {
  Plus,
  BriefcaseBusiness,
  MapPin,
  IndianRupee,
  Users,
  Wrench,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const API_URL = "https://workflex-lpv2.onrender.com/api";

const emptyJob = {
  title: "",
  category: "",
  workers: "1",
  location: "",
  minSalary: "",
  maxSalary: "",
  description: "",
  skills: "",
};

function PostJob() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [job, setJob] = useState(emptyJob);
  const [editJob, setEditJob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const savedJob = localStorage.getItem("workflex_edit_job");

      if (savedJob) {
        const parsedJob = JSON.parse(savedJob);

        if (parsedJob) {
          setEditJob(parsedJob);
          setJob({
            title: parsedJob.title || "",
            category: parsedJob.category || "",
            workers: String(parsedJob.workers || 1),
            location: parsedJob.location || "",
            minSalary: String(parsedJob.minSalary ?? ""),
            maxSalary: String(parsedJob.maxSalary ?? ""),
            description: parsedJob.description || "",
            skills: Array.isArray(parsedJob.skills)
              ? parsedJob.skills.join(", ")
              : parsedJob.skills || "",
          });
        }
      }
    } catch (err) {
      console.error("Unable to load job for editing:", err);
      setError("Unable to load the job details.");
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setJob((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePublish = async (event) => {
    event.preventDefault();
    setError("");

    const employerId = currentUser?._id || currentUser?.id;

    if (!employerId) {
      setError("Please log in again before posting a job.");
      return;
    }

    if (
      !job.title.trim() ||
      !job.category.trim() ||
      !job.location.trim() ||
      !job.description.trim() ||
      !job.workers ||
      job.minSalary === "" ||
      job.maxSalary === ""
    ) {
      setError("Please fill in all required job details.");
      return;
    }

    const workers = Number(job.workers);
    const minSalary = Number(job.minSalary);
    const maxSalary = Number(job.maxSalary);

    if (!Number.isInteger(workers) || workers < 1) {
      setError("Enter a valid number of workers.");
      return;
    }

    if (
      !Number.isFinite(minSalary) ||
      !Number.isFinite(maxSalary) ||
      minSalary < 0 ||
      maxSalary < minSalary
    ) {
      setError("Enter a valid salary range.");
      return;
    }

    const company =
      currentUser.companyName ||
      currentUser.company ||
      currentUser.name ||
      "WorkFlex Employer";

    const payload = {
      title: job.title.trim(),
      category: job.category.trim(),
      company,
      employerId,
      description: job.description.trim(),
      location: job.location.trim(),
      skills: job.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      minSalary,
      maxSalary,
      workers,
      status: editJob?.status || "Active",
    };

    setLoading(true);

    try {
      const jobId = editJob?._id || editJob?.id;

      const url = editJob
        ? `${API_URL}/employer/jobs/${jobId}`
        : `${API_URL}/employer/jobs`;

      const response = await fetch(url, {
        method: editJob ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (editJob
              ? "Unable to update the job."
              : "Unable to publish the job.")
        );
      }

      localStorage.removeItem("workflex_edit_job");

      alert(
        editJob
          ? "Job updated successfully!"
          : "Job published successfully!"
      );

      setJob(emptyJob);
      setEditJob(null);

      navigate("/employer/manage-jobs");
    } catch (err) {
      console.error("Job submission error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Plus size={15} />
              POST A JOB
            </span>

            <h1>{editJob ? "Edit Job" : "Post a New Job"}</h1>
            <p>
              Create a short-term job opportunity for workers of all skill
              levels.
            </p>
          </div>
        </div>

        <form
          className="dashboard-section job-form-card"
          onSubmit={handlePublish}
        >
          {error && (
            <div
              role="alert"
              style={{
                padding: "12px",
                marginBottom: "16px",
                borderRadius: "8px",
                background: "#fee2e2",
                color: "#991b1b",
              }}
            >
              {error}
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="title">Job Title *</label>
              <div className="form-input-icon">
                <BriefcaseBusiness size={18} />
                <input
                  id="title"
                  type="text"
                  name="title"
                  value={job.title}
                  onChange={handleChange}
                  placeholder="e.g. Warehouse Helper"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="category">Job Category *</label>
              <input
                id="category"
                type="text"
                name="category"
                value={job.category}
                onChange={handleChange}
                placeholder="e.g. Warehouse, Delivery, IT"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="workers">Number of Workers *</label>
              <div className="form-input-icon">
                <Users size={18} />
                <input
                  id="workers"
                  type="number"
                  name="workers"
                  min="1"
                  step="1"
                  value={job.workers}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="location">Work Location *</label>
              <div className="form-input-icon">
                <MapPin size={18} />
                <input
                  id="location"
                  type="text"
                  name="location"
                  value={job.location}
                  onChange={handleChange}
                  placeholder="Enter workplace location"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="minSalary">Minimum Salary (₹) *</label>
              <div className="form-input-icon">
                <IndianRupee size={18} />
                <input
                  id="minSalary"
                  type="number"
                  name="minSalary"
                  min="0"
                  value={job.minSalary}
                  onChange={handleChange}
                  placeholder="e.g. 500"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="maxSalary">Maximum Salary (₹) *</label>
              <div className="form-input-icon">
                <IndianRupee size={18} />
                <input
                  id="maxSalary"
                  type="number"
                  name="maxSalary"
                  min="0"
                  value={job.maxSalary}
                  onChange={handleChange}
                  placeholder="e.g. 1000"
                  required
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="skills">
                <Wrench size={16} style={{ display: "inline" }} /> Required
                Skills
              </label>
              <input
                id="skills"
                type="text"
                name="skills"
                value={job.skills}
                onChange={handleChange}
                placeholder="Enter skills separated by commas"
              />
              <small>Example: Packing, Loading, Communication</small>
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">Job Description *</label>
              <textarea
                id="description"
                rows="5"
                name="description"
                value={job.description}
                onChange={handleChange}
                placeholder="Describe the responsibilities, requirements, working hours and other details..."
                required
              />
            </div>
          </div>

          <div className="job-form-actions">
            <button
              type="submit"
              className="dashboard-primary-btn"
              disabled={loading}
            >
              <Plus size={17} />
              {loading
                ? "Please wait..."
                : editJob
                  ? "Update Job"
                  : "Publish Job"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/employer/manage-jobs")}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PostJob;
