
import {
  calculateJobMatch,
  getRecommendedJobs,
} from "./matchingService";

/**
 * Get ranked and personalized job recommendations.
 */
export const getJobRecommendations = (
  worker = {},
  jobs = [],
  options = {}
) => {
  const settings = options || {};

  const parsedMinimumScore = Number(settings.minimumScore);

  const minimumScore = Number.isFinite(parsedMinimumScore)
    ? Math.max(0, Math.min(100, parsedMinimumScore))
    : 0;

  const parsedLimit = Number(settings.limit);

  const limit =
    Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.floor(parsedLimit)
      : undefined;

  const recommendations = getRecommendedJobs(
    worker || {},
    Array.isArray(jobs) ? jobs : [],
    minimumScore
  );

  const rankedRecommendations = recommendations.map((job, index) => {
    const match = job?.matchDetails || {};

    return {
      ...job,
      recommendationRank: index + 1,
      matchPercentage: match.score ?? 0,
      matchLabel: match.label || "Not evaluated",
      matchingSkills: Array.isArray(match.matchingSkills)
        ? match.matchingSkills
        : [],
      missingSkills: Array.isArray(match.missingSkills)
        ? match.missingSkills
        : [],
      matchReasons: Array.isArray(match.reasons)
        ? match.reasons
        : [],
    };
  });

  return limit
    ? rankedRecommendations.slice(0, limit)
    : rankedRecommendations;
};

/**
 * Get detailed match information for one worker and one job.
 */
export const getJobRecommendationDetails = (
  worker = {},
  job = {}
) => {
  const safeJob = job || {};
  const match = calculateJobMatch(worker || {}, safeJob);

  const matchingSkills = Array.isArray(match?.matchingSkills)
    ? match.matchingSkills
    : [];

  const missingSkills = Array.isArray(match?.missingSkills)
    ? match.missingSkills
    : [];

  return {
    jobId: safeJob._id || safeJob.id || null,
    jobTitle: safeJob.title || "Untitled Job",
    matchPercentage: match?.score ?? 0,
    matchLabel: match?.label || "Not evaluated",
    matchingSkills,
    missingSkills,
    skillScore: match?.skillScore ?? 0,
    locationScore: match?.locationScore ?? 0,
    categoryScore: match?.categoryScore ?? 0,
    matchReasons: Array.isArray(match?.reasons)
      ? match.reasons
      : [],
    totalRequiredSkills:
      matchingSkills.length + missingSkills.length,
  };
};

export default {
  getJobRecommendations,
  getJobRecommendationDetails,
};
