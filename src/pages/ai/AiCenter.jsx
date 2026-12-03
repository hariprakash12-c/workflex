import "./AiCenter.css";
import AiAssistant from "../../components/ai/AiAssistant";

import { useNavigate } from "react-router-dom";
import {
  Brain,
  FileSearch,
  Lightbulb,
  Target,
  ArrowRight,
  Sparkles,
  CheckCircle,
  BriefcaseBusiness,
} from "lucide-react";

function AiCenter() {
  const navigate = useNavigate();

  const features = [
    {
      title: "Job Recommendations",
      description:
        "Discover suitable short-term jobs based on your skills, location and interests.",
      details: [
        "Personalized job matching",
        "Match percentage",
        "Matching and missing skills",
      ],
      icon: Target,
      path: "/ai/job-recommendations",
      color: "blue",
    },
    {
      title: "Resume Analysis",
      description:
        "Review your resume, identify missing sections and get useful improvement suggestions.",
      details: [
        "Resume quality score",
        "Skill detection",
        "Improvement suggestions",
      ],
      icon: FileSearch,
      path: "/ai/resume-analysis",
      color: "purple",
    },
    {
      title: "Skill Recommendations",
      description:
        "Discover useful skills that can help you qualify for more job opportunities.",
      details: [
        "Relevant skill suggestions",
        "Job-demand information",
        "Profile skill improvement",
      ],
      icon: Lightbulb,
      path: "/ai/skill-recommendations",
      color: "orange",
    },
  ];

  return (
    <main className="ai-center-page">
      <header className="ai-center-header">
        <div className="ai-center-icon">
          <Brain size={34} />
        </div>

        <span className="ai-center-label">
          <Sparkles size={15} />
          Smart Career Assistance
        </span>

        <h1>WorkFlex AI Center</h1>

        <p>
          Explore intelligent tools that help you discover suitable jobs,
          improve your resume and develop valuable skills.
        </p>

        <div className="ai-center-benefits">
          <span>
            <CheckCircle size={16} />
            Personalized matching
          </span>

          <span>
            <CheckCircle size={16} />
            Resume improvement
          </span>

          <span>
            <CheckCircle size={16} />
            Skill development
          </span>
        </div>
      </header>

      <section className="ai-center-section">
        <div className="ai-center-section-heading">
          <div>
            <h2>Explore AI Tools</h2>
            <p>Choose a tool to improve your job opportunities.</p>
          </div>

          <BriefcaseBusiness size={25} />
        </div>

        <div className="ai-center-features">
          {features.map((feature) => {
            const FeatureIcon = feature.icon;

            return (
              <article
                className={`ai-center-card ai-center-card-${feature.color}`}
                key={feature.title}
              >
                <div className="ai-center-card-icon">
                  <FeatureIcon size={28} />
                </div>

                <h2>{feature.title}</h2>

                <p>{feature.description}</p>

                <ul className="ai-center-feature-details">
                  {feature.details.map((detail) => (
                    <li key={detail}>
                      <CheckCircle size={15} />
                      {detail}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => navigate(feature.path)}
                >
                  Explore Tool
                  <ArrowRight size={17} />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="ai-center-information">
        <Sparkles size={23} />

        <div>
          <h3>How WorkFlex Smart Features Work</h3>
          <p>
            WorkFlex uses rule-based matching, resume content analysis
            and predefined skill recommendations to provide useful
            career assistance. These features work without paid AI API
            subscriptions.
          </p>
        </div>
      </section>
      <section className="ai-center-assistant-section">
  <h2>WorkFlex AI Assistant</h2>
  <p>Ask questions about jobs, applications, resumes and skills.</p>

  <AiAssistant />
</section>
    </main>
  );
}

export default AiCenter;
