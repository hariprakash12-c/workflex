
import { useEffect, useState } from "react";
import {
  Users,
  Briefcase,
  Building2,
  FileWarning,
  Star,
  ShieldCheck,
} from "lucide-react";

import { getJobs } from "../../services/api/jobApi";
import { getUsers } from "../../services/api/userApi";
import { reviewApi } from "../../services/api/reviewApi";
import reportApi from "../../services/api/reportApi";

function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    jobs: 0,
    companies: 0,
    reports: 0,
    reviews: 0,
    verifications: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
       const [
  usersResponse,
  jobsResponse,
  reviewsResponse,
  reportsResponse,
] = await Promise.all([
  getUsers(),
  getJobs(),
  reviewApi.getAdminReviews(),
  reportApi.getAdminReports(),
]);

        const users = Array.isArray(usersResponse)
          ? usersResponse
          : usersResponse?.users || usersResponse?.data || [];

        const jobs = Array.isArray(jobsResponse)
          ? jobsResponse
          : jobsResponse?.jobs || jobsResponse?.data || [];

        const companyReviews = reviewsResponse?.companyReviews || [];
        const workerReviews = reviewsResponse?.workerReviews || [];
        const reports = reportsResponse?.reports || [];

        if (active) {
          setStats({
            users: users.length,
            jobs: jobs.length,

            companies: users.filter((user) =>
              ["employer", "company"].includes(
                String(user.role || "").toLowerCase()
              )
            ).length,
reports: reports.length,

            reviews:
              companyReviews.length + workerReviews.length,

            verifications: users.filter(
              (user) =>
                String(user.verificationStatus || "").toLowerCase() !==
                "verified"
            ).length,
          });
        }
      } catch (err) {
        if (active) {
          setError("Unable to load dashboard information.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: "Total Users", value: stats.users, icon: Users },
    { label: "Total Jobs", value: stats.jobs, icon: Briefcase },
    { label: "Companies", value: stats.companies, icon: Building2 },
    { label: "Reports", value: stats.reports, icon: FileWarning },
    { label: "Reviews", value: stats.reviews, icon: Star },
    {
      label: "Pending Verifications",
      value: stats.verifications,
      icon: ShieldCheck,
    },
  ];

  return (
    <main className="admin-dashboard">
      <header className="admin-dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of the WorkFlex platform.</p>
      </header>

      {loading ? (
        <p>Loading dashboard...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <section className="admin-dashboard-grid">
          {cards.map((card) => {
            const CardIcon = card.icon;

            return (
              <article className="admin-dashboard-card" key={card.label}>
                <div className="admin-dashboard-card-icon">
                  <CardIcon size={24} />
                </div>

                <div>
                  <strong>{card.value}</strong>
                  <span>{card.label}</span>
                </div>
              </article>
            );
          })}
        </section>
      )}

   
    </main>
  );
}

export default AdminDashboard;
