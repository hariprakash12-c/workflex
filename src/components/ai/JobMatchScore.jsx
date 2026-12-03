
import { Target, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";

function JobMatchScore({
  score = 0,
  showLabel = true,
  matchingSkills = [],
  missingSkills = [],
  showDetails = false,
}) {
  const numericScore = Number(score);

  const safeScore = Number.isFinite(numericScore)
    ? Math.min(100, Math.max(0, numericScore))
    : 0;

  const getMatchLabel = () => {
    if (safeScore >= 80) return "Excellent Match";
    if (safeScore >= 60) return "Good Match";
    if (safeScore >= 40) return "Moderate Match";
    return "Low Match";
  };

  const getMatchColor = () => {
    if (safeScore >= 80) return "excellent";
    if (safeScore >= 60) return "good";
    if (safeScore >= 40) return "moderate";
    return "low";
  };

  return (
    <div
      className={`job-match-score job-match-${getMatchColor()}`}
    >
      <div className="job-match-score-icon">
        <Target size={22} />
      </div>

      <div className="job-match-score-content">
        <div className="job-match-score-heading">
          <strong>{safeScore}% Match</strong>

          {showLabel && (
            <span className="job-match-score-label">
              {getMatchLabel()}
            </span>
          )}
        </div>

        <div
          className="job-match-score-progress"
          role="progressbar"
          aria-label="Job match score"
          aria-valuenow={safeScore}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="job-match-score-fill"
            style={{ width: `${safeScore}%` }}
          />
        </div>

        <small>
          <CheckCircle size={14} />
          Based on available job and skill information
        </small>

        {showDetails && (
          <div className="job-match-score-details">
            {matchingSkills.length > 0 && (
              <div>
                <h4>
                  <TrendingUp size={15} />
                  Matching Skills
                </h4>

                <p>{matchingSkills.join(", ")}</p>
              </div>
            )}

            {missingSkills.length > 0 && (
              <div>
                <h4>
                  <AlertCircle size={15} />
                  Skills to Improve
                </h4>

                <p>{missingSkills.join(", ")}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default JobMatchScore;
