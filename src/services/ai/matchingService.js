
const normalize = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, " ")
    .replace(/\s+/g, " ");

const toArray = (value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
};

// Supports skills stored as strings or objects.
const getSkillName = (skill) => {
  if (typeof skill === "string") return normalize(skill);

  if (skill && typeof skill === "object") {
    return normalize(
      skill.name ||
      skill.skill ||
      skill.title ||
      skill.label ||
      ""
    );
  }

  return "";
};

const unique = (items) => [...new Set(items)];

const getJobSkills = (job) =>
  unique(toArray(job?.skills).map(getSkillName).filter(Boolean));

const getWorkerSkills = (worker) =>
  unique(toArray(worker?.skills).map(getSkillName).filter(Boolean));

// Handles common variations in skill names.
const skillAliases = {
  communication: ["communication skills", "verbal communication"],
  typing: ["data entry", "computer typing"],
  excel: ["ms excel", "microsoft excel", "spreadsheet"],
  computer: ["basic computer", "computer knowledge"],
  driving: ["driver", "vehicle driving"],
  cooking: ["food preparation"],
  cleaning: ["housekeeping"],
  sales: ["selling"],
  customer: ["customer service", "customer support"],
};

const areSkillsMatching = (workerSkill, jobSkill) => {
  if (workerSkill === jobSkill) return true;

  const workerAliases = [
    workerSkill,
    ...(skillAliases[workerSkill] || []),
  ];

  const jobAliases = [
    jobSkill,
    ...(skillAliases[jobSkill] || []),
  ];

  return workerAliases.some((first) =>
    jobAliases.some((second) => first === second)
  );
};

const getLocationScore = (worker, job) => {
  const workerLocation = normalize(worker?.location);
  const jobLocation = normalize(job?.location);

  if (!workerLocation || !jobLocation) return 10;

  if (
    workerLocation === jobLocation ||
    workerLocation.includes(jobLocation) ||
    jobLocation.includes(workerLocation)
  ) {
    return 25;
  }

  return 0;
};

const getCategoryScore = (worker, job) => {
  const workerCategory = normalize(
    worker?.preferredCategory || worker?.category
  );

  const jobCategory = normalize(job?.category);

  if (!workerCategory || !jobCategory) return 5;

  return workerCategory === jobCategory ? 15 : 0;
};

/**
 * Calculates how well a worker matches a job.
 * Returns a score from 0 to 100.
 */
export const calculateJobMatch = (worker = {}, job = {}) => {
  const safeWorker = worker || {};
  const safeJob = job || {};

  const workerSkills = getWorkerSkills(safeWorker);
  const jobSkills = getJobSkills(safeJob);

  const matchingSkills = jobSkills.filter((jobSkill) =>
    workerSkills.some((workerSkill) =>
      areSkillsMatching(workerSkill, jobSkill)
    )
  );

  const missingSkills = jobSkills.filter(
    (jobSkill) => !matchingSkills.includes(jobSkill)
  );

  const skillScore =
    jobSkills.length > 0
      ? (matchingSkills.length / jobSkills.length) * 60
      : 30;

  const locationScore = getLocationScore(safeWorker, safeJob);
  const categoryScore = getCategoryScore(safeWorker, safeJob);

  const score = Math.min(
    100,
    Math.max(
      0,
      Math.round(skillScore + locationScore + categoryScore)
    )
  );

  const reasons = [];

  if (matchingSkills.length > 0) {
    reasons.push(
      `You match ${matchingSkills.length} required skill(s).`
    );
  }

  if (locationScore === 25) {
    reasons.push("The job location matches your location.");
  }

  if (categoryScore === 15) {
    reasons.push("The job matches your preferred category.");
  }

  if (missingSkills.length > 0) {
    reasons.push(
      `You may need to improve: ${missingSkills.join(", ")}.`
    );
  }

  if (reasons.length === 0) {
    reasons.push("Add your skills and location to improve job matching.");
  }

  return {
    score,
    matchingSkills,
    missingSkills,
    skillScore: Math.round(skillScore),
    locationScore,
    categoryScore,
    reasons,
    label:
      score >= 80
        ? "Excellent Match"
        : score >= 60
          ? "Good Match"
          : score >= 40
            ? "Fair Match"
            : "Low Match",
  };
};

/**
 * Returns active jobs ranked by their match score.
 */
export const getRecommendedJobs = (
  worker = {},
  jobs = [],
  minimumScore = 0
) => {
  if (!Array.isArray(jobs)) return [];

  const parsedMinimumScore = Number(minimumScore);

  const safeMinimumScore = Number.isFinite(parsedMinimumScore)
    ? Math.max(0, Math.min(100, parsedMinimumScore))
    : 0;

  return jobs
    .filter((job) => {
      const status = normalize(job?.status);

      return !status || status === "active";
    })
    .map((job) => ({
      ...job,
      matchDetails: calculateJobMatch(worker || {}, job || {}),
    }))
    .filter(
      (job) => job.matchDetails.score >= safeMinimumScore
    )
    .sort(
      (a, b) => b.matchDetails.score - a.matchDetails.score
    );
};

export default {
  calculateJobMatch,
  getRecommendedJobs,
};
