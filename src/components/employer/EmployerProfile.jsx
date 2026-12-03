
import { Building2, Mail, Phone, MapPin, Globe, Pencil } from "lucide-react";

function EmployerProfile({ employer = {}, onEdit }) {
  const companyName =
    employer.companyName ||
    employer.name ||
    employer.businessName ||
    "Company Name";

  const details = [
    {
      label: "Email",
      value: employer.email || employer.gmail || "Not provided",
      icon: Mail,
    },
    {
      label: "Phone",
      value: employer.phone || employer.mobile || "Not provided",
      icon: Phone,
    },
    {
      label: "Location",
      value:
        employer.location ||
        employer.address ||
        "Location not provided",
      icon: MapPin,
    },
    {
      label: "Website",
      value: employer.website || "Not provided",
      icon: Globe,
    },
  ];

  return (
    <section className="employer-profile-card">
      <div className="employer-profile-header">
        <div className="employer-profile-avatar">
          <Building2 size={30} />
        </div>

        <div>
          <h2>{companyName}</h2>
          <p>{employer.industry || "Industry not specified"}</p>
        </div>

        {onEdit && (
          <button
            type="button"
            className="employer-profile-edit"
            onClick={onEdit}
          >
            <Pencil size={16} />
            Edit
          </button>
        )}
      </div>

      {employer.description && (
        <div className="employer-profile-description">
          <h3>About</h3>
          <p>{employer.description}</p>
        </div>
      )}

      <div className="employer-profile-information">
        {details.map((detail) => {
          const DetailIcon = detail.icon;

          return (
            <div className="employer-profile-detail" key={detail.label}>
              <DetailIcon size={18} />
              <div>
                <span>{detail.label}</span>
                {detail.label === "Website" && employer.website ? (
                  <a
                    href={employer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {detail.value}
                  </a>
                ) : (
                  <strong>{detail.value}</strong>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default EmployerProfile;
