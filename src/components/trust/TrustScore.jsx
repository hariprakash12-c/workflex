
import { ShieldCheck, TrendingUp } from "lucide-react";

function TrustScore({ score = 0, label = "Trust Score" }) {
  const numericScore = Number(score);

  const safeScore = Number.isFinite(numericScore)
    ? Math.min(100, Math.max(0, numericScore))
    : 0;

  const getLevel = () => {
    if (safeScore >= 80) return "Excellent";
    if (safeScore >= 60) return "Good";
    if (safeScore >= 40) return "Average";
    if (safeScore > 0) return "Needs Improvement";
    return "Not Rated";
  };

  return (
    <div className="trust-score-card">
      <div className="trust-score-header">
        <div>
          <h3>{label}</h3>
          <p>Your reliability and activity score</p>
        </div>

        <ShieldCheck size={25} />
      </div>

      <div className="trust-score-value">
        <strong>{safeScore}</strong>
        <span>/100</span>
      </div>

      <div
        className="trust-score-progress"
        role="progressbar"
        aria-label={label}
        aria-valuenow={safeScore}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div style={{ width: `${safeScore}%` }} />
      </div>

      <div className="trust-score-footer">
        <span>{getLevel()}</span>
        <span>
          <TrendingUp size={15} />
          {safeScore}% score
        </span>
      </div>
    </div>
  );
}

export default TrustScore;
