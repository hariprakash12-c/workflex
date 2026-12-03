
import {
  Briefcase,
  Users,
  CheckCircle,
  Clock,
  Star,
} from "lucide-react";

function EmployerStats({
  totalJobs = 0,
  activeJobs = 0,
  totalApplications = 0,
  completedJobs = 0,
  averageRating = 0,
}) {
  const stats = [
    {
      label: "Total Jobs",
      value: totalJobs,
      icon: Briefcase,
    },
    {
      label: "Active Jobs",
      value: activeJobs,
      icon: Clock,
    },
    {
      label: "Applications",
      value: totalApplications,
      icon: Users,
    },
    {
      label: "Completed Jobs",
      value: completedJobs,
      icon: CheckCircle,
    },
    {
      label: "Average Rating",
      value: (Number(averageRating) || 0).toFixed(1),
      icon: Star,
    },
  ];

  return (
    <section className="employer-stats">
      {stats.map((stat) => {
        const StatIcon = stat.icon;

        return (
          <article className="employer-stat-card" key={stat.label}>
            <div className="employer-stat-icon">
              <StatIcon size={22} />
            </div>

            <div className="employer-stat-content">
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default EmployerStats;
