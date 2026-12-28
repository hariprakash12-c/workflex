
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CheckCircle,
  CalendarDays,
  Building2,
  LoaderCircle,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function WorkHistory() {
  const [completedJobs, setCompletedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadWorkHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const currentUser = JSON.parse(
          localStorage.getItem("workflex_current_user") ||
          localStorage.getItem("workflex_user") ||
          "null"
        );

        const workerId = currentUser?._id || currentUser?.id;

        if (!workerId) {
          setError("Worker account not found. Please log in again.");
          return;
        }

        const response = await fetch(
  `${API_URL}/applications/worker/${workerId}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load your work history."
          );
        }

        const applications = Array.isArray(data) ? data : [];

        const completed = applications.filter(
          (application) => application.status === "Completed"
        );

        setCompletedJobs(completed);
      } catch (err) {
        setError(err.message || "Unable to load work history.");
      } finally {
        setLoading(false);
      }
    };

    loadWorkHistory();
  }, []);

  const getJobTitle = (application) => {
    return (
      application.jobTitle ||
      application.jobId?.title ||
      "Completed Job"
    );
  };

  const getCompanyName = (application) => {
    return (
      application.company ||
      application.jobId?.company ||
      application.employerId?.company ||
      application.employerId?.name ||
      "WorkFlex Employer"
    );
  };

  const getCompletionDate = (application) => {
    const date = application.updatedAt || application.createdAt;

    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <BriefcaseBusiness size={15} />
              WORK HISTORY
            </span>

            <h1>My Work History</h1>

            <p>
              View your completed jobs and work experience on WorkFlex.
            </p>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-left">
            <div>
              <h2>Completed Jobs</h2>
              <p>
                Total completed jobs: {completedJobs.length}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <LoaderCircle size={25} className="spin" />
              <p>Loading your work history...</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <p>{error}</p>
            </div>
          ) : completedJobs.length === 0 ? (
            <div className="empty-state">
              <BriefcaseBusiness size={35} />
              <h3>No Completed Jobs Yet</h3>
              <p>
                Once a company marks your accepted application as
                completed, your work experience will appear here.
              </p>
            </div>
          ) : (
            <div className="work-history-list">
              {completedJobs.map((application) => (
                <div
                  className="application-card"
                  key={application._id || application.id}
                >
                  <div className="application-icon">
                    <BriefcaseBusiness size={22} />
                  </div>

                  <div className="application-info">
                    <h3>{getJobTitle(application)}</h3>

                    <p>
                      <Building2 size={14} />
                      {getCompanyName(application)}
                    </p>

                    <span>
                      <CalendarDays size={14} />
                      Completed: {getCompletionDate(application)}
                    </span>
                  </div>

                  <div className="application-status accepted">
                    <CheckCircle size={15} />
                    Completed
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default WorkHistory;
