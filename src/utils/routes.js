
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  VERIFY_PHONE: "/verify-phone",

  WORKER_DASHBOARD: "/seeker/dashboard",
  FIND_JOBS: "/seeker/find-jobs",
  JOB_DETAILS: "/seeker/job-details",
  COMPANY_DETAILS: "/seeker/company-details",
  SAVED_JOBS: "/seeker/saved-jobs",
  MY_APPLICATIONS: "/seeker/applications",
  WORK_HISTORY: "/seeker/work-history",
  WORKER_PROFILE: "/seeker/profile",
  WORKER_REVIEWS: "/seeker/reviews",
  WORKER_REPORTS: "/seeker/reports",
  WORKER_TRUST: "/seeker/trust-center",
  WORKER_SETTINGS: "/seeker/settings",

  EMPLOYER_DASHBOARD: "/employer/dashboard",
  POST_JOB: "/employer/post-job",
  MANAGE_JOBS: "/employer/manage-jobs",
  JOB_APPLICANTS: "/employer/job-applicants",
  APPLICANT_DETAILS: "/employer/applicant-details",
  EMPLOYER_PROFILE: "/employer/profile",
  EMPLOYER_REVIEWS: "/employer/reviews",
  EMPLOYER_REPORTS: "/employer/reports",
  EMPLOYER_TRUST: "/employer/trust-center",
  EMPLOYER_SETTINGS: "/employer/settings",
  WORKPLACE: "/employer/workplace",
};

export const getDashboardRoute = (role) => {
  const normalizedRole = String(role || "").toLowerCase();

  if (normalizedRole === "worker") {
    return ROUTES.WORKER_DASHBOARD;
  }

  if (
    normalizedRole === "employer" ||
    normalizedRole === "company"
  ) {
    return ROUTES.EMPLOYER_DASHBOARD;
  }

  return ROUTES.LOGIN;
};

export const getLoginRoute = () => ROUTES.LOGIN;

export const getHomeRoute = () => ROUTES.HOME;

export default ROUTES;
