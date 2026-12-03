
import { ShieldCheck } from "lucide-react";
import TrustScore from "../trust/TrustScore";
import TrustBadge from "../trust/TrustBadge";

function EmployerTrustScore({
  score = 0,
  verificationStatus = "unverified",
  showDetails = true,
}) {
  const numericScore = Number(score);

  const safeScore = Number.isFinite(numericScore)
    ? Math.min(100, Math.max(0, numericScore))
    : 0;

  const status =
    String(verificationStatus).toLowerCase() === "verified"
      ? "verified"
      : "unverified";

  return (
    <section className="employer-trust-score">
      <div className="employer-trust-score-header">
        <h3>
          <ShieldCheck size={21} />
          Company Trust Profile
        </h3>

        <TrustBadge status={status} />
      </div>

      <TrustScore score={safeScore} />

      {showDetails && (
        <div className="employer-trust-score-details">
          <p>
            Verification: <strong>
              {status === "verified" ? "Verified" : "Not verified"}
            </strong>
          </p>

          <p>
            Trust level: <strong>
              {safeScore >= 80
                ? "Excellent"
                : safeScore >= 60
                  ? "Good"
                  : safeScore >= 40
                    ? "Average"
                    : "Needs improvement"}
            </strong>
          </p>
        </div>
      )}
    </section>
  );
}

export default EmployerTrustScore;
