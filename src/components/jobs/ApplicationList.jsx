
import { User, Mail, Calendar, Eye } from "lucide-react";
import JobStatus from "./JobStatus";

function ApplicationList({
  applications = [],
  onViewDetails,
  loading = false,
}) {
  if (loading) {
    return <p className="application-list-message">Loading applications...</p>;
  }

  if (!applications.length) {
    return (
      <div className="application-list-empty">
        <User size={32} />
        <h3>No applications yet</h3>
        <p>Applications for your jobs will appear here.</p>
      </div>
    );
  }

  const getApplicantName = (application) =>
    application.workerName ||
    application.workerId?.name ||
    application.workerId?.fullName ||
    application.applicantName ||
    "Worker";

  const getApplicantEmail = (application) =>
    application.workerEmail ||
    application.workerId?.gmail ||
    application.workerId?.email ||
    application.applicantGmail ||
    "Email not available";

  const getApplicationDate = (application) => {
    const date = application.createdAt || application.appliedAt;

    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "Date not available"
      : parsedDate.toLocaleDateString("en-IN");
  };

  const handleView = (application) => {

    if (typeof onViewDetails === "function") {
      onViewDetails(application);
    }
  };

  return (
    <div className="application-list">
      {applications.map((application) => {
        const applicationId = application._id || application.id;

        return (
          <article
            className="application-list-card"
            key={applicationId}
          >
            <div className="application-list-info">
              <h3>{getApplicantName(application)}</h3>

              <p>
                <Mail size={15} />
                {getApplicantEmail(application)}
              </p>

              <p>
                <Calendar size={15} />
                Applied: {getApplicationDate(application)}
              </p>

              <p>
                Job:{" "}
                {application.jobTitle ||
                  application.jobId?.title ||
                  "Job details unavailable"}
              </p>
            </div>

            <div className="application-list-actions">
              <JobStatus status={application.status || "Pending"} />

              <button
                type="button"
                onClick={() => handleView(application)}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default ApplicationList;
