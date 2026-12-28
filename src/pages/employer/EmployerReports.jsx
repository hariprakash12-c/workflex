
import { useEffect, useState } from "react";
import {
  Flag,
  AlertTriangle,
  CheckCircle,
  Clock,
  IndianRupee,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

function EmployerReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReports = async () => {
      try {
        const currentUser = JSON.parse(
          localStorage.getItem("workflex_current_user") || "null"
        );

        const employerId = currentUser?._id || currentUser?.id;

        if (!employerId) {
          setError("Company account not found. Please log in again.");
          return;
        }

        const response = await fetch(
          `${API_URL}/salary-reports/employer/${employerId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load reports.");
        }

        setReports(Array.isArray(data) ? data : data.reports || []);
      } catch (err) {
        console.error("Load salary reports error:", err);
        setError(err.message || "Could not load reports.");
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const updateReportStatus = async (reportId, status) => {
    setUpdatingId(reportId);

    try {
      const response = await fetch(
        `${API_URL}/salary-reports/${reportId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update report.");
      }

      setReports((previous) =>
        previous.map((report) =>
          String(report._id || report.id) === String(reportId)
            ? { ...report, status: data.report?.status || status }
            : report
        )
      );
    } catch (err) {
      console.error("Update report error:", err);
      alert(err.message || "Could not update report status.");
    } finally {
      setUpdatingId("");
    }
  };

  const getStatusClass = (status) => {
    if (status === "Resolved") return "resolved-status";
    if (status === "Reviewed") return "reviewing";
    return "reviewing";
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Flag size={15} />
              REPORTS
            </span>

            <h1>Company Reports</h1>
            <p>Track salary disputes reported by workers.</p>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="report-summary">
            <div>
              <AlertTriangle size={22} />
              <strong>{reports.length}</strong>
              <span>Total Reports</span>
            </div>

            <div>
              <Clock size={22} />
              <strong>
                {reports.filter((report) => report.status === "Pending").length}
              </strong>
              <span>Pending</span>
            </div>

            <div>
              <CheckCircle size={22} />
              <strong>
                {reports.filter((report) => report.status === "Resolved").length}
              </strong>
              <span>Resolved</span>
            </div>
          </div>
        </div>

        <div className="dashboard-section">
          {loading ? (
            <p>Loading reports...</p>
          ) : error ? (
            <p>{error}</p>
          ) : reports.length === 0 ? (
            <p>No salary reports have been submitted against your company.</p>
          ) : (
            reports.map((report) => {
              const reportId = report._id || report.id;
              const worker =
                report.workerId && typeof report.workerId === "object"
                  ? report.workerId
                  : {};
              const job =
                report.jobId && typeof report.jobId === "object"
                  ? report.jobId
                  : {};

              const workerName =
                worker.name ||
                worker.fullName ||
                worker.gmail ||
                worker.email ||
                "Worker";

              return (
                <div className="report-card" key={reportId}>
                  <div className="report-icon">
                    <IndianRupee size={22} />
                  </div>

                  <div className="report-info">
                    <h3>Salary Dispute</h3>

                    <p>Reported by {workerName}</p>

                    <p>
                      Job: {job.title || "Job details unavailable"}
                    </p>

                    <p>
                      Promised Salary: ₹
                      {Number(report.promisedSalary || 0).toLocaleString(
                        "en-IN"
                      )}
                    </p>

                    <p>
                      Actual Salary: ₹
                      {Number(report.actualSalary || 0).toLocaleString(
                        "en-IN"
                      )}
                    </p>

                    {report.details && <p>Details: {report.details}</p>}

                    <span>
                      Reported on:{" "}
                      {report.createdAt
                        ? new Date(report.createdAt).toLocaleDateString()
                        : "Date unavailable"}
                    </span>
                  </div>

                  <div className="report-actions">
                    <div className={`report-status ${getStatusClass(report.status)}`}>
                      {report.status || "Pending"}
                    </div>

                    {report.status === "Pending" && (
                      <button
                        type="button"
                        disabled={updatingId === reportId}
                        onClick={() =>
                          updateReportStatus(reportId, "Reviewed")
                        }
                      >
                        {updatingId === reportId
                          ? "Updating..."
                          : "Mark Reviewed"}
                      </button>
                    )}

                    {report.status === "Reviewed" && (
                      <button
                        type="button"
                        disabled={updatingId === reportId}
                        onClick={() =>
                          updateReportStatus(reportId, "Resolved")
                        }
                      >
                        {updatingId === reportId
                          ? "Updating..."
                          : "Mark Resolved"}
                      </button>
                    )}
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

export default EmployerReports;
