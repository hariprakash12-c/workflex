
import { Briefcase, Calendar, Eye } from "lucide-react";
import JobStatus from "../jobs/JobStatus";

function WorkerApplications({
  applications = [],
  loading = false,
  onViewDetails,
}) {
  if (loading) {
    return <p>Loading your applications...</p>;
  }

  if (!applications.length) {
    return (
      <div className="worker-applications-empty">
        <Briefcase size={32} />
        <h3>No applications yet</h3>
        <p>Apply for jobs to see your application history here.</p>
      </div>
    );
  }

  return (
    <section className="worker-applications">
      <h3>My Job Applications</h3>

      <div className="worker-applications-list">
        {applications.map((application, index) => {
          const job =
            typeof application.jobId === "object"
              ? application.jobId
              : null;

          const applicationId = application._id || application.id;

          const dateValue = application.createdAt || application.appliedAt;
          const date = dateValue ? new Date(dateValue) : null;

          const formattedDate =
            date && !Number.isNaN(date.getTime())
              ? date.toLocaleDateString("en-IN")
              : "Date not available";

          return (
            <article
              className="worker-application-card"
              key={applicationId || index}
            >
              <div>
                <h4>
                  {application.jobTitle ||
                    job?.title ||
                    "Job details unavailable"}
                </h4>

                <p>
                  {application.company ||
                    job?.company ||
                    "Company not specified"}
                </p>

                <span>
                  <Calendar size={14} />
                  Applied: {formattedDate}
                </span>
              </div>

              <div className="worker-application-actions">
                <JobStatus status={application.status || "Pending"} />

                {onViewDetails && (
                  <button
                    type="button"
                    onClick={() => onViewDetails(application)}
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default WorkerApplications;
