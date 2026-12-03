
import { BarChart3, Briefcase, Users, CheckCircle, Clock } from "lucide-react";

function EmployerReports({
  totalJobs = 0,
  activeJobs = 0,
  totalApplications = 0,
  acceptedApplications = 0,
  completedJobs = 0,
}) {
  const reports = [
    {
      label: "Total Jobs Posted",
      value: totalJobs,
      icon: Briefcase,
    },
    {
      label: "Active Jobs",
      value: activeJobs,
      icon: Clock,
    },
    {
      label: "Applications Received",
      value: totalApplications,
      icon: Users,
    },
    {
      label: "Accepted Applications",
      value: acceptedApplications,
      icon: CheckCircle,
    },
    {
      label: "Completed Jobs",
      value: completedJobs,
      icon: BarChart3,
    },
  ];

  return (
    <section className="employer-reports">
      <div className="employer-reports-heading">
        <BarChart3 size={23} />
        <div>
          <h2>Employer Reports</h2>
          <p>Overview of your job posting and application activity</p>
        </div>
      </div>

      <div className="employer-report-grid">
        {reports.map((report) => {
          const ReportIcon = report.icon;

          return (
            <article className="employer-report-card" key={report.label}>
              <div className="employer-report-icon">
                <ReportIcon size={22} />
              </div>

              <div>
                <strong>{Number(report.value) || 0}</strong>
                <span>{report.label}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default EmployerReports;
