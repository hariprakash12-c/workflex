import "./SkillRecommendations.css";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Lightbulb,
  Search,
  TrendingUp,
  CheckCircle,
  Target,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import jobApi from "../../services/api/jobApi";

const skillSuggestions = [
  {
    name: "Communication",
    aliases: ["communication skills", "verbal communication"],
    category: "Soft Skills",
    description: "Improve workplace communication and teamwork.",
    jobs: ["Customer Service", "Sales", "Receptionist", "Team Assistant"],
    level: "Beginner",
  },
  {
    name: "Basic Computer Skills",
    aliases: ["computer", "computer knowledge", "computer basics"],
    category: "Computer Skills",
    description: "Learn basic computer operations and digital tools.",
    jobs: ["Office Assistant", "Data Entry", "Computer Operator"],
    level: "Beginner",
  },
  {
    name: "Data Entry",
    aliases: ["data entry operator", "data management"],
    category: "Office Skills",
    description: "Develop typing and information management skills.",
    jobs: ["Data Entry Operator", "Office Assistant"],
    level: "Beginner",
  },
  {
    name: "Customer Service",
    aliases: ["customer support", "customer care"],
    category: "Professional Skills",
    description: "Learn how to assist customers professionally.",
    jobs: ["Customer Support", "Sales", "Receptionist"],
    level: "Beginner",
  },
  {
    name: "Inventory Management",
    aliases: ["inventory", "stock management", "stock handling"],
    category: "Warehouse Skills",
    description: "Understand stock handling and product organization.",
    jobs: ["Warehouse Worker", "Store Assistant", "Stock Manager"],
    level: "Beginner",
  },
  {
    name: "Time Management",
    aliases: ["time management skills"],
    category: "Soft Skills",
    description: "Complete assigned tasks efficiently and on time.",
    jobs: ["All job categories"],
    level: "Beginner",
  },
  {
    name: "MS Office",
    aliases: ["microsoft office", "office applications"],
    category: "Computer Skills",
    description: "Learn Word, Excel and other office applications.",
    jobs: ["Office Assistant", "Data Entry", "Accounts Assistant"],
    level: "Beginner",
  },
  {
    name: "Problem Solving",
    aliases: ["problem solving skills"],
    category: "Soft Skills",
    description: "Improve your ability to handle workplace challenges.",
    jobs: ["All job categories"],
    level: "Beginner",
  },
  {
    name: "Typing",
    aliases: ["typing skills", "typing speed"],
    category: "Office Skills",
    description: "Improve typing speed and accuracy.",
    jobs: ["Data Entry", "Office Assistant"],
    level: "Beginner",
  },
  {
    name: "Driving",
    aliases: ["driver", "vehicle driving"],
    category: "Practical Skills",
    description: "Develop safe driving skills and learn traffic rules.",
    jobs: ["Delivery Driver", "Driver", "Transport Assistant"],
    level: "Beginner",
  },
  {
    name: "Cooking",
    aliases: ["food preparation", "kitchen work"],
    category: "Practical Skills",
    description: "Learn food preparation, kitchen hygiene and cooking.",
    jobs: ["Kitchen Helper", "Cook", "Restaurant Assistant"],
    level: "Beginner",
  },
  {
    name: "Cleaning and Housekeeping",
    aliases: ["cleaning", "housekeeping", "sanitation"],
    category: "Practical Skills",
    description: "Learn cleaning methods, hygiene and workplace safety.",
    jobs: ["Housekeeping", "Cleaning Staff", "Facility Assistant"],
    level: "Beginner",
  },
  {
    name: "Packing",
    aliases: ["product packing", "packaging", "packing work"],
    category: "Warehouse Skills",
    description: "Learn product packing, labeling and safe handling.",
    jobs: ["Packing Worker", "Warehouse Assistant"],
    level: "Beginner",
  },
  {
    name: "Machine Operation",
    aliases: ["machine operator", "operating machines"],
    category: "Technical Skills",
    description: "Learn to operate workplace machines safely.",
    jobs: ["Machine Operator", "Factory Worker"],
    level: "Beginner",
  },
  {
    name: "Excel",
    aliases: ["microsoft excel", "spreadsheet"],
    category: "Computer Skills",
    description: "Learn spreadsheets, formulas and basic data handling.",
    jobs: ["Data Entry", "Office Assistant", "Accounts Assistant"],
    level: "Beginner",
  },
  {
    name: "Sales",
    aliases: ["selling", "sales skills", "retail sales"],
    category: "Professional Skills",
    description: "Learn product presentation and customer interaction.",
    jobs: ["Sales Assistant", "Retail Worker", "Promoter"],
    level: "Beginner",
  },
];

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const getSkills = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return normalize(item);

        return normalize(
          item?.name || item?.skill || item?.title || ""
        );
      })
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value.split(",").map(normalize).filter(Boolean);
  }

  return [];
};

const matchesSkill = (existingSkills, skill) => {
  const possibleNames = [
    skill.name,
    ...(skill.aliases || []),
  ].map(normalize);

  return existingSkills.some((existing) =>
    possibleNames.some(
      (name) =>
        existing === name ||
        existing.includes(name) ||
        name.includes(existing)
    )
  );
};

function SkillRecommendations() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadJobs() {
      try {
       const response = await jobApi.getAllJobs();

     const jobList = response.data.jobs || response.data;

        if (active) {
          setJobs(Array.isArray(jobList) ? jobList : []);
        }
      } catch (err) {
        console.error("Skill recommendation error:", err);

        if (active) {
          setError(
            "Job requirements could not be loaded. Showing general skill suggestions instead."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadJobs();

    return () => {
      active = false;
    };
  }, []);

  const workerSkills = useMemo(
    () => getSkills(currentUser?.skills),
    [currentUser?.skills]
  );

  const recommendedSkills = useMemo(() => {
    const allRequiredSkills = [
      ...new Set(
        jobs.flatMap((job) => getSkills(job.skills))
      ),
    ];

    return skillSuggestions
      .map((skill) => {
        const alreadyKnown = matchesSkill(workerSkills, skill);

        const foundInJobs = allRequiredSkills.some(
          (jobSkill) =>
            matchesSkill([jobSkill], skill)
        );

        return {
          ...skill,
          alreadyKnown,
          recommended: foundInJobs,
        };
      })
      .filter((skill) => !skill.alreadyKnown)
      .sort(
        (a, b) =>
          Number(b.recommended) - Number(a.recommended)
      );
  }, [jobs, workerSkills]);

  const filteredSkills = recommendedSkills.filter((skill) =>
    `${skill.name} ${skill.category} ${skill.description} ${skill.jobs.join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="skill-recommendations-page">
      <button
        type="button"
        className="ai-back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <header className="ai-page-header">
        <Lightbulb size={32} />

        <h1>AI Skill Recommendations</h1>

        <p>
          Discover useful skills that can improve your job
          opportunities based on your profile and available jobs.
        </p>
      </header>

      <div className="ai-recommendation-intro">
        <Sparkles size={21} />

        <div>
          <h3>Personalized Skill Development</h3>
          <p>
            WorkFlex compares your current skills with available
            job requirements and suggests skills you can develop.
          </p>
        </div>
      </div>

      <div className="skill-recommendation-search">
        <Search size={19} />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search skills..."
          aria-label="Search skills"
        />
      </div>

      <div className="skill-recommendation-summary">
        <div>
          <Target size={21} />
          <span>Your skills</span>
          <strong>{workerSkills.length}</strong>
        </div>

        <div>
          <TrendingUp size={21} />
          <span>Suggested skills</span>
          <strong>{recommendedSkills.length}</strong>
        </div>
      </div>

      {loading ? (
        <p>Analyzing job requirements...</p>
      ) : (
        <>
          {error && (
            <p className="resume-analysis-note" role="status">
              {error}
            </p>
          )}

          <div className="ai-results-heading">
            <h2>Skills to Improve</h2>
            <span>{filteredSkills.length} suggestions</span>
          </div>

          <section className="skill-recommendation-grid">
            {filteredSkills.length > 0 ? (
              filteredSkills.map((skill) => (
                <article
                  className="skill-recommendation-card"
                  key={skill.name}
                >
                  <div className="skill-recommendation-icon">
                    <TrendingUp size={23} />
                  </div>

                  <span>{skill.category}</span>

                  <h2>{skill.name}</h2>

                  <p>{skill.description}</p>

                  <p>
                    <strong>Level:</strong> {skill.level}
                  </p>

                  {skill.recommended && (
                    <div className="skill-job-relevance">
                      <CheckCircle size={15} />
                      Relevant to available jobs
                    </div>
                  )}

                  <div className="skill-related-jobs">
                    <strong>Related opportunities</strong>
                    <p>{skill.jobs.join(", ")}</p>
                  </div>
                </article>
              ))
            ) : (
              <p>
                No matching skills found. Try another search or update your profile.
              </p>
            )}
          </section>
        </>
      )}

      <p className="resume-analysis-note">
        These are rule-based suggestions, not predictions from a
        trained machine-learning model. Learn skills that are
        relevant to the work you want to do.
      </p>
    </main>
  );
}

export default SkillRecommendations;
