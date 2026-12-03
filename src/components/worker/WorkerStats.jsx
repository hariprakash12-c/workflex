
import {
  Briefcase,
  CheckCircle,
  Clock,
  Star,
} from "lucide-react";

function WorkerStats({
  totalApplications = 0,
  acceptedApplications = 0,
  completedJobs = 0,
  averageRating = 0,
}) {
  const stats = [
    {
      label: "Applications",
      value: totalApplications,
      icon: Briefcase,
      className: "worker-stat-applications",
    },
    {
      label: "Accepted",
      value: acceptedApplications,
      icon: CheckCircle,
      className: "worker-stat-accepted",
    },
    {
      label: "Completed Jobs",
      value: completedJobs,
      icon: Clock,
      className: "worker-stat-completed",
    },
    {
      label: "Average Rating",
      value: Number(averageRating).toFixed(1),
      icon: Star,
      className: "worker-stat-rating",
    },
  ];

  return (
    <section className="worker-stats">
      {stats.map((stat) => {
        const StatIcon = stat.icon;

        return (
          <article
            className={`worker-stat-card ${stat.className}`}
            key={stat.label}
          >
            <div className="worker-stat-icon">
              <StatIcon size={22} />
            </div>

            <div>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default WorkerStats;
