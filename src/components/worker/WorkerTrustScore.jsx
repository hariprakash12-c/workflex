
import { ShieldCheck } from "lucide-react";
import TrustScore from "../trust/TrustScore";
import TrustBadge from "../trust/TrustBadge";

function WorkerTrustScore({
  score = 0,
  verificationStatus = "unverified",
  showDetails = true,
}) {
  const numericScore = Number(score);
  const safeScore = Number.isFinite(numericScore)
    ? Math.min(100, Math.max(0, numericScore))
    : 0;

  const trustStatus =
    safeScore >= 80
      ? "trusted"
      : verificationStatus === "verified"
        ? "verified"
        : verificationStatus;

  return (
    <section className="worker-trust-score">
      <div className="worker-trust-score-header">
        <h3>
          <ShieldCheck size={21} />
          Worker Trust Profile
        </h3>

        <TrustBadge status={trustStatus} />
      </div>

      <TrustScore score={safeScore} />

      {showDetails && (
        <div className="worker-trust-score-details">
          <p>
            Verification:{" "}
            <strong>
              {String(verificationStatus).toLowerCase() === "verified"
                ? "Verified"
                : "Not verified"}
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

export default WorkerTrustScore;
