
import { Building2, MapPin, Mail, Phone, Globe } from "lucide-react";

function CompanyDetails({ company = {}, showContact = true }) {
  const name =
    company.companyName ||
    company.name ||
    company.businessName ||
    "Company";

  const location =
    company.location ||
    company.address ||
    company.workplaceAddress ||
    "Location not provided";

  return (
    <section className="employer-company-details">
      <div className="employer-company-details-header">
        <div className="employer-company-icon">
          <Building2 size={26} />
        </div>

        <div>
          <h2>{name}</h2>
          <p>{company.industry || "Industry not specified"}</p>
        </div>
      </div>

      {company.description && (
        <div className="employer-company-description">
          <h3>About the Company</h3>
          <p>{company.description}</p>
        </div>
      )}

      <div className="employer-company-information">
        <div>
          <MapPin size={18} />
          <span>{location}</span>
        </div>

        {showContact && company.email && (
          <div>
            <Mail size={18} />
            <span>{company.email}</span>
          </div>
        )}

        {showContact && company.phone && (
          <div>
            <Phone size={18} />
            <span>{company.phone}</span>
          </div>
        )}

        {company.website && (
          <div>
            <Globe size={18} />
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit company website
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

export default CompanyDetails;
