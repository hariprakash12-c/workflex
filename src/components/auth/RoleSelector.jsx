
import { BriefcaseBusiness, UserRound } from "lucide-react";

function RoleSelector({ value, onChange }) {
  const roles = [
    {
      id: "seeker",
      title: "Worker",
      description: "Find jobs and earn money",
      icon: UserRound,
    },
    {
      id: "employer",
      title: "Company",
      description: "Post jobs and hire workers",
      icon: BriefcaseBusiness,
    },
  ];

  return (
    <div className="auth-input-group">
      <label>Select Account Type</label>

      <div className="role-selector">
        {roles.map((role) => {
          const Icon = role.icon;
          const selected = value === role.id;

          return (
            <button
              key={role.id}
              type="button"
              className={`role-option ${selected ? "active" : ""}`}
              onClick={() => onChange(role.id)}
              aria-pressed={selected}
            >
              <span className="role-option-icon">
                <Icon size={22} />
              </span>

              <span className="role-option-content">
                <strong>{role.title}</strong>
                <small>{role.description}</small>
              </span>

              <span className="role-radio">
                {selected && <span />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default RoleSelector;