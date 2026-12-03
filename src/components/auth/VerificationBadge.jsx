
import { ShieldCheck } from "lucide-react";

function VerificationBadge({ text = "Verified", className = "" }) {
  return (
    <span
      className={`verification-badge ${className}`.trim()}
      role="status"
      aria-label={text}
      title={text}
    >
      <ShieldCheck size={15} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}

export default VerificationBadge;
