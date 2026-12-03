
import { useEffect, useState } from "react";
import { FileWarning, CalendarDays, User, Briefcase } from "lucide-react";
import reportApi from "../../services/api/reportApi";

function ManageReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReports = async () => {
      try {
        const response = await reportApi.getAdminReports();
        setReports(response?.reports || []);
      } catch (err) {
        setError(err.message || "Unable to load reports.");
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  return (
    <main className="admin-manage-reports">
      <header className="admin-page-header">
        <h1>
          <FileWarning size={26} />
          Manage Reports
        </h1>
        <p>Review salary complaints submitted by WorkFlex users.</p>
      </header>

      {loading ? (
        <p>Loading reports...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : reports.length === 0 ? (
        <section className="admin-empty-state">
          <FileWarning size={35} />
          <h2>No Reports Available</h2>
          <p>There are currently no salary complaints to review.</p>
        </section>
      ) : (
        <section className="admin-report-list">
          {reports.map((report) => (
            <article
              className="admin-report-card"
              key={report._id}
            >
              <h2>Salary Complaint</h2>

              <p>
                <User size={15} /> Worker:{" "}
                {report.workerId?.name ||
                  report.workerId?.fullName ||
                  report.workerId?.email ||
                  "Unknown"}
              </p>

              <p>
                <Briefcase size={15} /> Company:{" "}
                {report.employerId?.companyName ||
                  report.employerId?.name ||
                  "Unknown"}
              </p>

              <p>
                Job: {report.jobId?.title || "Job unavailable"}
              </p>

              <p>
                Promised Salary: ₹{report.promisedSalary}
              </p>

              <p>
                Actual Salary: ₹{report.actualSalary}
              </p>

              <p>
                Details: {report.details || "No additional details"}
              </p>

              <p>
                Status: <strong>{report.status}</strong>
              </p>

              <span>
                <CalendarDays size={15} />
                {report.createdAt
                  ? new Date(report.createdAt).toLocaleDateString()
                  : "Date unavailable"}
              </span>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default ManageReports;
