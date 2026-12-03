
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Star,
  MessageSquare,
  Flag,
  BadgeCheck,
  ChevronRight,
} from "lucide-react";

function TrustCenter() {
  const navigate = useNavigate();

  const trustSections = [
    {
      title: "Ratings",
      description: "View user ratings and average scores.",
      icon: Star,
      path: "/trust/ratings",
    },
    {
      title: "Reviews",
      description: "Read feedback from workers and employers.",
      icon: MessageSquare,
      path: "/trust/reviews",
    },
    {
      title: "Reports",
      description: "View reported issues and their status.",
      icon: Flag,
      path: "/trust/reports",
    },
    {
      title: "Verification",
      description: "Check account verification information.",
      icon: BadgeCheck,
      path: "/trust/verification",
    },
  ];

  return (
    <main className="trust-center-page">
      <header className="trust-page-header">
        <h1>
          <ShieldCheck size={28} />
          Trust Center
        </h1>
        <p>
          WorkFlex promotes a safe and reliable environment for workers
          and employers.
        </p>
      </header>

      <section className="trust-center-intro">
        <ShieldCheck size={38} />
        <div>
          <h2>Building Trust Together</h2>
          <p>
            Explore ratings, reviews, reports and verification information
            to understand the trust features of WorkFlex.
          </p>
        </div>
      </section>

      <section className="trust-center-grid">
        {trustSections.map((section) => {
          const Icon = section.icon;

          return (
            <button
              type="button"
              className="trust-center-card"
              key={section.title}
              onClick={() => navigate(section.path)}
            >
              <div className="trust-center-card-icon">
                <Icon size={25} />
              </div>

              <div>
                <h2>{section.title}</h2>
                <p>{section.description}</p>
              </div>

              <ChevronRight size={21} />
            </button>
          );
        })}
      </section>
    </main>
  );
}

export default TrustCenter;
