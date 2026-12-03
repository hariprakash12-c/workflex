
import { FileText, Calendar, AlertCircle } from "lucide-react";

function WorkerReports({ reports = [], loading = false }) {
  if (loading) {
    return <p>Loading your reports...</p>;
  }

  if (!reports.length) {
    return (
      <div className="worker-reports-empty">
        <FileText size={30} />
        <h3>No reports available</h3>
        <p>Your submitted reports will appear here.</p>
      </div>
    );
  }

  return (
    <section className="worker-reports">
      <h3>My Reports</h3>

      <div className="worker-reports-list">
        {reports.map((report, index) => {
          const dateValue = report.createdAt || report.date;
          const date = dateValue ? new Date(dateValue) : null;

          const formattedDate =
            date && !Number.isNaN(date.getTime())
              ? date.toLocaleDateString("en-IN")
              : "Date not available";

          return (
            <article
              className="worker-report-card"
              key={report._id || report.id || index}
            >
              <div className="worker-report-icon">
                <AlertCircle size={20} />
              </div>

              <div className="worker-report-content">
                <h4>{report.reason || report.title || "Submitted Report"}</h4>

                <p>
                  {report.description ||
                    report.message ||
                    "No additional details provided."}
                </p>

                <span>
                  <Calendar size={14} />
                  {formattedDate}
                </span>
              </div>

              <span
                className={`report-status report-status-${String(
                  report.status || "pending"
                ).toLowerCase()}`}
              >
                {report.status || "Pending"}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default WorkerReports;
