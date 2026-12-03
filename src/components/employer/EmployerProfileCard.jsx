
import {
  Building2,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";

function EmployerProfileCard({ employer = {}, onClick }) {
  const companyName =
    employer.companyName ||
    employer.name ||
    employer.businessName ||
    "Company";

  const rating = Number(employer.rating || employer.averageRating || 0);

  return (
    <article
      className="employer-profile-card"
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (onClick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick();
        }
      }}
    >
      <div className="employer-profile-card-header">
        <div className="employer-profile-card-icon">
          <Building2 size={28} />
        </div>

        <div className="employer-profile-card-title">
          <h3>{companyName}</h3>
          <span>{employer.industry || "Industry not specified"}</span>
        </div>

        {String(employer.verificationStatus).toLowerCase() === "verified" && (
          <span className="employer-verified-label">
            <ShieldCheck size={15} />
            Verified
          </span>
        )}
      </div>

      <div className="employer-profile-card-details">
        <p>
          <MapPin size={16} />
          {employer.location ||
            employer.address ||
            "Location not provided"}
        </p>

        {employer.email && (
          <p>
            <Mail size={16} />
            {employer.email}
          </p>
        )}

        {employer.phone && (
          <p>
            <Phone size={16} />
            {employer.phone}
          </p>
        )}
      </div>

      <div className="employer-profile-card-rating">
        <Star size={17} />
        <strong>{Number.isFinite(rating) ? rating.toFixed(1) : "0.0"}</strong>
        <span>Company rating</span>
      </div>

      {employer.description && (
        <p className="employer-profile-card-description">
          {employer.description}
        </p>
      )}
    </article>
  );
}

export default EmployerProfileCard;
