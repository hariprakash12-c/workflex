
import {
  BriefcaseBusiness,
  MapPin,
  Clock,
  IndianRupee,
  Users,
  CalendarDays,
} from "lucide-react";
import { formatDate } from "../../utils/formatters";

function JobDetails({ job }) {
  if (!job) {
    return (
      <div className="dashboard-section">
        <p>Job details are not available.</p>
      </div>
    );
  }

  const salary =
    job.salary ?? job.pay ?? job.dailyWage ?? null;

  const vacancies =
    job.vacancies ?? job.workersRequired ?? job.numberOfWorkers;

  return (
    <section className="dashboard-section">
      <div className="job-details-top">
        <div className="job-company-icon">
          <BriefcaseBusiness size={25} />
        </div>

        <div>
          <h2>{job.title || "Untitled Job"}</h2>
          <p>{job.company || job.companyName || "WorkFlex Employer"}</p>
        </div>
      </div>

      <div className="job-details-main">
        <h3>Job Information</h3>

        <p>{job.description || "No job description provided."}</p>

        <div className="job-card-details">
          <span>
            <MapPin size={16} />
            {job.location || "Location not specified"}
          </span>

          <span>
            <Clock size={16} />
            {job.jobType || job.type || "Temporary"}
          </span>

          {salary !== null && (
            <span>
              <IndianRupee size={16} />
              {typeof salary === "object"
                ? `${salary.min ?? ""} - ${salary.max ?? ""}`
                : salary}
            </span>
          )}

          {vacancies !== undefined && (
            <span>
              <Users size={16} />
              {vacancies} workers required
            </span>
          )}

          {job.createdAt && (
            <span>
              <CalendarDays size={16} />
              Posted {formatDate(job.createdAt)}
            </span>
          )}
        </div>

        {job.requirements && (
          <>
            <h3>Requirements</h3>
            <p>
              {Array.isArray(job.requirements)
                ? job.requirements.join(", ")
                : job.requirements}
            </p>
          </>
        )}

        {job.skills && (
          <>
            <h3>Required Skills</h3>
            <p>
              {Array.isArray(job.skills)
                ? job.skills.join(", ")
                : job.skills}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export default JobDetails;
