
import { MapPin, Clock, IndianRupee, Bookmark } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDate } from "../../utils/formatters";

function JobCard({ job, onSave, isSaved = false }) {
  const navigate = useNavigate();

  if (!job) return null;

  const jobId = job._id || job.id;

  const title = job.title || "Untitled Job";
  const company = job.company || job.companyName || "WorkFlex Employer";
  const location = job.location || "Location not specified";
  const jobType = job.jobType || job.type || "Temporary";

  const salary =
    job.salary ??
    job.pay ??
    job.dailyWage ??
    job.salaryRange ??
    null;

  const postedDate = job.createdAt || job.postedAt;

  const handleViewDetails = () => {
    if (!jobId) return;

    localStorage.setItem("workflex_selected_job", JSON.stringify(job));
    navigate("/seeker/job-details");
  };

  const handleSave = (event) => {
    event.stopPropagation();

    if (onSave) {
      onSave(job);
    }
  };

  return (
    <article className="job-card">
      <div className="job-card-header">
        <div>
          <h3>{title}</h3>
          <p className="job-card-company">{company}</p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          aria-label={isSaved ? "Remove saved job" : "Save job"}
          title={isSaved ? "Remove saved job" : "Save job"}
        >
          <Bookmark
            size={20}
            fill={isSaved ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="job-card-details">
        <span>
          <MapPin size={15} />
          {location}
        </span>

        <span>
          <Clock size={15} />
          {jobType}
        </span>

        {salary !== null && (
          <span>
            <IndianRupee size={15} />
            {typeof salary === "object"
              ? `${salary.min ?? ""} - ${salary.max ?? ""}`
              : salary}
          </span>
        )}
      </div>

      {job.description && (
        <p className="job-card-description">
          {job.description.length > 130
            ? `${job.description.slice(0, 130)}...`
            : job.description}
        </p>
      )}

      <div className="job-card-footer">
        <span>
          {postedDate ? `Posted ${formatDate(postedDate)}` : "Recently posted"}
        </span>

        <button type="button" onClick={handleViewDetails}>
          View Details
        </button>
      </div>
    </article>
  );
}

export default JobCard;
