
import {
  Sparkles,
  MapPin,
  Briefcase,
  Trophy,
  CheckCircle,
} from "lucide-react";

import JobMatchScore from "./JobMatchScore";

function JobRecommendation({
  jobs = [],
  loading = false,
  onViewJob,
}) {
  if (loading) {
    return (
      <div className="job-recommendation-loading">
        <Sparkles size={20} />
        Finding suitable jobs for you...
      </div>
    );
  }

  if (!Array.isArray(jobs) || jobs.length === 0) {
    return (
      <div className="job-recommendation-empty">
        <Sparkles size={30} />
        <h3>No recommendations available</h3>
        <p>
          Complete your profile and add skills to get better job suggestions.
        </p>
      </div>
    );
  }

  return (
    <section className="job-recommendations">
      <h3>
        <Sparkles size={21} />
        Recommended Jobs
      </h3>

      <div className="job-recommendation-list">
        {jobs.map((job, index) => {
          const jobId = job._id || job.id;

          const match = job.matchDetails || {};

          const score = Number(
            match.score ??
              job.matchScore ??
              job.score ??
              job.matchPercentage ??
              0
          );

          const matchingSkills =
            match.matchingSkills || job.matchingSkills || [];

          const missingSkills =
            match.missingSkills || job.missingSkills || [];

          const rank = job.recommendationRank || index + 1;

          const location =
            typeof job.location === "string"
              ? job.location
              : job.location?.address ||
                job.location?.city ||
                "Location not specified";

          return (
            <article
              className="job-recommendation-card"
              key={jobId || index}
            >
              <div className="job-recommendation-info">
                <div className="job-recommendation-rank">
                  <Trophy size={15} />
                  Recommendation #{rank}
                </div>

                <h4>{job.title || "Untitled Job"}</h4>

                <p className="job-recommendation-company">
                  <Briefcase size={15} />
                  {job.company ||
                    job.companyName ||
                    job.employerId?.companyName ||
                    job.employerId?.name ||
                    "Company not specified"}
                </p>

                <p>
                  <MapPin size={15} />
                  {location}
                </p>

                {job.jobType || job.duration ? (
                  <p>
                    <Briefcase size={15} />
                    {job.jobType || job.duration}
                  </p>
                ) : null}
              </div>

              <JobMatchScore
                score={score}
                matchingSkills={matchingSkills}
                missingSkills={missingSkills}
                showDetails
              />

              {matchingSkills.length > 0 && (
                <div className="job-recommendation-reasons">
                  <h5>
                    <CheckCircle size={15} />
                    Why this job matches
                  </h5>

                  <p>
                    You have {matchingSkills.length} matching skill(s)
                    for this opportunity.
                  </p>
                </div>
              )}

              {onViewJob && (
                <button
                  type="button"
                  onClick={() => onViewJob(job)}
                >
                  View Job
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default JobRecommendation;
