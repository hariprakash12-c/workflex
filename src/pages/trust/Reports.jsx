
import { useEffect, useState } from "react";
import { Flag, AlertCircle, CheckCircle } from "lucide-react";
import { getReports } from "../../services/api/reportApi";

function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadReports() {
      try {
        const response = await getReports();

        const reportList = Array.isArray(response)
          ? response
          : response?.reports || response?.data || [];

        if (active) setReports(reportList);
      } catch {
        if (active) {
          setError("Unable to load reports.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReports();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="trust-reports-page">
      <header className="trust-page-header">
        <h1>
          <Flag size={26} />
          Reports
        </h1>
        <p>View reported issues and their status.</p>
      </header>

      {loading ? (
        <p>Loading reports...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : reports.length === 0 ? (
        <section className="trust-empty-state">
          <CheckCircle size={35} />
          <h2>No Reports</h2>
          <p>No reports have been submitted yet.</p>
        </section>
      ) : (
        <section className="trust-report-list">
          {reports.map((report, index) => (
            <article
              className="trust-report-card"
              key={report._id || report.id || index}
            >
              <div className="trust-report-icon">
                <AlertCircle size={22} />
              </div>

              <div className="trust-report-info">
                <h2>{report.title || report.subject || "Reported Issue"}</h2>

                <p>
                  {report.description ||
                    report.message ||
                    "No description provided."}
                </p>

                <span>
                  Reported user:{" "}
                  {report.reportedUserName ||
                    report.targetName ||
                    "Not specified"}
                </span>

                <small>
                  {report.createdAt
                    ? new Date(report.createdAt).toLocaleDateString()
                    : ""}
                </small>
              </div>

              <span className="trust-report-status">
                {report.status || "Pending"}
              </span>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Reports;
