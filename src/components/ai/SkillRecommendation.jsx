
import { useState } from "react";
import {
  BookOpen,
  Sparkles,
  Plus,
  CheckCircle,
  TrendingUp,
} from "lucide-react";

function SkillRecommendation({
  skills = [],
  onAddSkill,
  loading = false,
}) {
  const [addingSkill, setAddingSkill] = useState("");
  const [addedSkills, setAddedSkills] = useState([]);

  const handleAddSkill = async (skillName) => {
    if (
      typeof onAddSkill !== "function" ||
      !skillName ||
      addingSkill
    ) {
      return;
    }

    setAddingSkill(skillName);

    try {
      await onAddSkill(skillName);

      setAddedSkills((previous) =>
        previous.includes(skillName)
          ? previous
          : [...previous, skillName]
      );
    } catch (error) {
      console.error("Unable to add skill:", error);
    } finally {
      setAddingSkill("");
    }
  };

  if (loading) {
    return (
      <div className="skill-recommendation-loading">
        <Sparkles size={19} />
        Finding recommended skills...
      </div>
    );
  }

  if (!Array.isArray(skills) || skills.length === 0) {
    return (
      <div className="skill-recommendation-empty">
        <BookOpen size={28} />
        <h3>No skill suggestions available</h3>
        <p>
          Complete your profile to receive useful skill recommendations.
        </p>
      </div>
    );
  }

  return (
    <section className="skill-recommendations">
      <h3>
        <Sparkles size={21} />
        Recommended Skills
      </h3>

      <p className="skill-recommendation-description">
        Improve your job opportunities by learning these useful skills.
      </p>

      <div className="skill-recommendation-list">
        {skills.map((item, index) => {
          const skill =
            typeof item === "string"
              ? { name: item }
              : item || {};

          const skillName =
            skill.name || skill.skill || "Unnamed Skill";

          const isAdded = addedSkills.includes(skillName);
          const isAdding = addingSkill === skillName;

          return (
            <article
              className="skill-recommendation-card"
              key={skill._id || skill.id || `${skillName}-${index}`}
            >
              <div className="skill-recommendation-info">
                <h4>{skillName}</h4>

                {skill.category && (
                  <span className="skill-category">
                    {skill.category}
                  </span>
                )}

                {skill.reason && <p>{skill.reason}</p>}

                {skill.demand && (
                  <span className="skill-demand">
                    <TrendingUp size={14} />
                    Demand: {skill.demand}
                  </span>
                )}

                {skill.relatedJobs && (
                  <p className="skill-related-jobs">
                    Useful for: {skill.relatedJobs}
                  </p>
                )}
              </div>

              {onAddSkill && (
                <button
                  type="button"
                  onClick={() => handleAddSkill(skillName)}
                  disabled={isAdding || isAdded || Boolean(addingSkill)}
                >
                  {isAdded ? (
                    <>
                      <CheckCircle size={16} />
                      Added
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      {isAdding ? "Adding..." : "Add Skill"}
                    </>
                  )}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default SkillRecommendation;
