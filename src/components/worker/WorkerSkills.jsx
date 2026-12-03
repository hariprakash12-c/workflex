
import { useState } from "react";
import { Code, Plus, X, Save } from "lucide-react";

function WorkerSkills({
  skills = [],
  onSave,
  loading = false,
}) {
  const [newSkill, setNewSkill] = useState("");
  const [selectedSkills, setSelectedSkills] = useState(
    skills.map((skill) =>
      typeof skill === "string"
        ? skill
        : skill.name || skill.skill || ""
    ).filter(Boolean)
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const addSkill = () => {
    const trimmedSkill = newSkill.trim();

    if (!trimmedSkill) return;

    const alreadyExists = selectedSkills.some(
      (skill) => skill.toLowerCase() === trimmedSkill.toLowerCase()
    );

    if (alreadyExists) {
      setError("This skill has already been added.");
      return;
    }

    setSelectedSkills((previous) => [...previous, trimmedSkill]);
    setNewSkill("");
    setError("");
    setSuccess("");
  };

  const removeSkill = (skillToRemove) => {
    setSelectedSkills((previous) =>
      previous.filter((skill) => skill !== skillToRemove)
    );

    setSuccess("");
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (typeof onSave !== "function") {
      setError("Skill saving is not connected yet.");
      return;
    }

    try {
      await onSave(selectedSkills);
      setSuccess("Skills updated successfully.");
    } catch (err) {
      setError(err?.message || "Unable to save skills.");
    }
  };

  return (
    <section className="worker-skills">
      <h3>
        <Code size={21} />
        My Skills
      </h3>

      <div className="worker-skills-tags">
        {selectedSkills.length > 0 ? (
          selectedSkills.map((skill) => (
            <span className="worker-skill-tag" key={skill}>
              {skill}

              <button
                type="button"
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
              >
                <X size={14} />
              </button>
            </span>
          ))
        ) : (
          <p>No skills added yet.</p>
        )}
      </div>

      <div className="worker-skills-add">
        <input
          type="text"
          value={newSkill}
          onChange={(event) => setNewSkill(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addSkill();
            }
          }}
          placeholder="Enter a skill"
          maxLength={50}
        />

        <button
          type="button"
          onClick={addSkill}
          disabled={!newSkill.trim()}
        >
          <Plus size={16} />
          Add
        </button>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      {success && <p className="form-success" role="status">{success}</p>}

      <button
        type="button"
        onClick={handleSave}
        disabled={loading}
      >
        <Save size={16} />
        {loading ? "Saving..." : "Save Skills"}
      </button>
    </section>
  );
}

export default WorkerSkills;
