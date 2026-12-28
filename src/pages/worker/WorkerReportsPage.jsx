
import { useEffect, useState } from "react";
import {
  Flag,
  AlertTriangle,
  CheckCircle,
  Clock,
  LoaderCircle,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function WorkerReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReports = async () => {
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
          `${API_URL}/salary-reports/worker/${workerId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load reports."
          );
        }

        setReports(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Unable to load reports.");
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const getStatusClass = (status) => {
    switch (status) {
      case "Resolved":
        return "resolved-status";
      case "Reviewed":
        return "reviewing";
      default:
        return "reviewing";
    }
  };

  const getCompanyName = (report) =>
    report.company ||
    report.employerId?.company ||
    report.employerId?.name ||
    report.jobId?.company ||
    "Company";

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Flag size={15} />
              REPORTS
            </span>

            <h1>My Reports</h1>
            <p>Track the salary issues you have reported on WorkFlex.</p>
          </div>
        </div>

        <div className="dashboard-section">
          {loading ? (
            <div className="empty-state">
              <LoaderCircle size={24} className="spin" />
              <p>Loading your reports...</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <p>{error}</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="empty-state">
              <Flag size={35} />
              <h3>No Reports Found</h3>
              <p>
                Salary reports you submit will appear here with their
                current status.
              </p>
            </div>
          ) : (
            reports.map((report) => (
              <div
                className="report-card"
                key={report._id || report.id}
              >
                <div
                  className={`report-icon ${
                    report.status === "Resolved" ? "resolved" : ""
                  }`}
                >
                  {report.status === "Resolved" ? (
                    <CheckCircle size={22} />
                  ) : report.status === "Reviewed" ? (
                    <Clock size={22} />
                  ) : (
                    <AlertTriangle size={22} />
                  )}
                </div>

                <div className="report-info">
                  <h3>
                    {report.title || report.issueType || "Salary Report"}
                  </h3>

                  <p>{getCompanyName(report)}</p>

                  <span>
                    Reported on{" "}
                    {report.createdAt
                      ? new Date(report.createdAt).toLocaleDateString()
                      : "Date unavailable"}
                  </span>

                  {report.details && (
                    <p>{report.details}</p>
                  )}
                </div>

                <div
                  className={`report-status ${getStatusClass(
                    report.status
                  )}`}
                >
                  {report.status || "Pending"}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default WorkerReportsPage;
