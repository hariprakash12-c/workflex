
import {
  calculateJobMatch,
  getRecommendedJobs,
} from "./matchingService";

import {
  getJobRecommendations,
  getJobRecommendationDetails,
} from "./recommendationService";

/**
 * Analyze how well a worker matches a particular job.
 */
export const analyzeWorkerMatch = (worker = {}, job = {}) => {
  return calculateJobMatch(
    worker || {},
    job || {}
  );
};

/**
 * Get personalized job recommendations.
 */
export const recommendJobs = (
  worker = {},
  jobs = [],
  options = {}
) => {
  return getJobRecommendations(
    worker || {},
    Array.isArray(jobs) ? jobs : [],
    options || {}
  );
};

/**
 * Get detailed matching information for a job.
 */
export const getMatchDetails = (worker = {}, job = {}) => {
  return getJobRecommendationDetails(
    worker || {},
    job || {}
  );
};

/**
 * Get recommended jobs with a minimum match score.
 */
export const getFilteredRecommendations = (
  worker = {},
  jobs = [],
  minimumScore = 40
) => {
  const parsedScore = Number(minimumScore);

  const score = Number.isFinite(parsedScore)
    ? Math.max(0, Math.min(100, parsedScore))
    : 40;

  return getRecommendedJobs(
    worker || {},
    Array.isArray(jobs) ? jobs : [],
    score
  );
};

/**
 * Get a simple explanation of a job match.
 */
export const getMatchExplanation = (worker = {}, job = {}) => {
  const match = calculateJobMatch(
    worker || {},
    job || {}
  );

  return {
    score: match?.score ?? 0,
    label: match?.label || "Not evaluated",
    reasons: Array.isArray(match?.reasons)
      ? match.reasons
      : [],
    matchingSkills: Array.isArray(match?.matchingSkills)
      ? match.matchingSkills
      : [],
    missingSkills: Array.isArray(match?.missingSkills)
      ? match.missingSkills
      : [],
  };
};

export default {
  analyzeWorkerMatch,
  recommendJobs,
  getMatchDetails,
  getFilteredRecommendations,
  getMatchExplanation,
};
