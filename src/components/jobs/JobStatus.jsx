
import {
  Clock,
  CheckCircle,
  XCircle,
  Briefcase,
  AlertCircle,
} from "lucide-react";

function JobStatus({ status = "Pending" }) {
  const normalizedStatus = String(status).toLowerCase();

  const statusConfig = {
    pending: {
      label: "Pending",
      className: "status-pending",
      icon: Clock,
    },
    accepted: {
      label: "Accepted",
      className: "status-accepted",
      icon: CheckCircle,
    },
    rejected: {
      label: "Rejected",
      className: "status-rejected",
      icon: XCircle,
    },
    completed: {
      label: "Completed",
      className: "status-completed",
      icon: Briefcase,
    },
    open: {
      label: "Open",
      className: "status-open",
      icon: CheckCircle,
    },
    closed: {
      label: "Closed",
      className: "status-closed",
      icon: XCircle,
    },
  };

  const config = statusConfig[normalizedStatus] || {
    label: status || "Unknown",
    className: "status-unknown",
    icon: AlertCircle,
  };

  const StatusIcon = config.icon;

  return (
    <span className={`job-status ${config.className}`}>
      <StatusIcon size={15} />
      {config.label}
    </span>
  );
}

export default JobStatus;
