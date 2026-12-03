
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  XCircle,
} from "lucide-react";

function VerificationStatus({ status = "pending", message }) {
  const normalizedStatus = String(status).toLowerCase();

  const configurations = {
    verified: {
      label: "Verified",
      description: "Your details have been verified.",
      className: "verification-verified",
      icon: ShieldCheck,
    },
    pending: {
      label: "Pending Verification",
      description: "Your verification is waiting for review.",
      className: "verification-pending",
      icon: Clock,
    },
    rejected: {
      label: "Verification Rejected",
      description: "Your verification was not approved.",
      className: "verification-rejected",
      icon: XCircle,
    },
    unverified: {
      label: "Not Verified",
      description: "Your account has not been verified yet.",
      className: "verification-unverified",
      icon: ShieldAlert,
    },
  };

  const config = configurations[normalizedStatus] || {
    label: "Unknown Status",
    description: "Verification status is unavailable.",
    className: "verification-unverified",
    icon: ShieldAlert,
  };

  const StatusIcon = config.icon;

  return (
    <div className={`verification-status ${config.className}`}>
      <StatusIcon size={22} />

      <div>
        <h4>{config.label}</h4>
        <p>{message || config.description}</p>
      </div>
    </div>
  );
}

export default VerificationStatus;
