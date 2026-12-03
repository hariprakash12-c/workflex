
import { User, Mail, Phone, MapPin, Briefcase } from "lucide-react";

function WorkerProfile({ worker = {} }) {
  const name =
    worker.name ||
    worker.fullName ||
    "Worker";

  const email =
    worker.gmail ||
    worker.email ||
    "Email not available";

  const phone =
    worker.phone ||
    worker.phoneNumber ||
    "Phone not available";

  const location =
    typeof worker.location === "string"
      ? worker.location
      : worker.location?.address ||
        worker.location?.city ||
        "Location not provided";

  const skills = Array.isArray(worker.skills)
    ? worker.skills
    : [];

  return (
    <section className="worker-profile-card">
      <div className="worker-profile-header">
        <div className="worker-profile-avatar">
          <User size={32} />
        </div>

        <div>
          <h2>{name}</h2>
          <p>{worker.role || "Job Seeker"}</p>
        </div>
      </div>

      <div className="worker-profile-details">
        <p>
          <Mail size={17} />
          <span>{email}</span>
        </p>

        <p>
          <Phone size={17} />
          <span>{phone}</span>
        </p>

        <p>
          <MapPin size={17} />
          <span>{location}</span>
        </p>

        {worker.experience !== undefined && (
          <p>
            <Briefcase size={17} />
            <span>{worker.experience} experience</span>
          </p>
        )}
      </div>

      <div className="worker-profile-skills">
        <h3>Skills</h3>

        {skills.length > 0 ? (
          <div className="worker-skill-tags">
            {skills.map((skill, index) => (
              <span key={index}>
                {typeof skill === "string"
                  ? skill
                  : skill.name || skill.skill || "Skill"}
              </span>
            ))}
          </div>
        ) : (
          <p>No skills added yet.</p>
        )}
      </div>

      {worker.bio && (
        <div className="worker-profile-bio">
          <h3>About Me</h3>
          <p>{worker.bio}</p>
        </div>
      )}
    </section>
  );
}

export default WorkerProfile;
