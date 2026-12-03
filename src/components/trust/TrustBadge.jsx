
import {
  ShieldCheck,
  ShieldAlert,
  Shield,
  CheckCircle,
} from "lucide-react";

function TrustBadge({ status = "unverified", score }) {
  const normalizedStatus = String(status).toLowerCase();

  const configurations = {
    verified: {
      label: "Verified",
      className: "trust-badge-verified",
      icon: ShieldCheck,
    },
    trusted: {
      label: "Trusted",
      className: "trust-badge-trusted",
      icon: CheckCircle,
    },
    unverified: {
      label: "Not Verified",
      className: "trust-badge-unverified",
      icon: Shield,
    },
    warning: {
      label: "Needs Attention",
      className: "trust-badge-warning",
      icon: ShieldAlert,
    },
    suspended: {
      label: "Suspended",
      className: "trust-badge-suspended",
      icon: ShieldAlert,
    },
  };

  const config = configurations[normalizedStatus] || {
    label: status,
    className: "trust-badge-unverified",
    icon: Shield,
  };

  const BadgeIcon = config.icon;

  return (
    <span className={`trust-badge ${config.className}`}>
      <BadgeIcon size={15} />
      {config.label || "Unknown"}
      {score !== undefined && score !== null && (
        <span className="trust-badge-score">
          {score}
        </span>
      )}
    </span>
  );
}

export default TrustBadge;
