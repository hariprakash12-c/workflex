
export const APP_NAME = "WorkFlex";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://workflex-lpv2.onrender.com/api";

export const USER_ROLES = {
  WORKER: "worker",
  EMPLOYER: "employer",
};

export const APPLICATION_STATUS = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  COMPLETED: "Completed",
};

export const JOB_STATUS = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
};

export const STORAGE_KEYS = {
  USER: "workflex_user",
  CURRENT_USER: "workflex_current_user",
  LOGGED_IN: "workflex_logged_in",
  SAVED_JOBS: "workflex_saved_jobs",
  SELECTED_JOB: "workflex_selected_job",
  SELECTED_APPLICATION: "workflex_selected_application",
  EDIT_JOB: "workflex_edit_job",
};

export const DEMO_OTP = "123456";

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  WORKER_DASHBOARD: "/seeker/dashboard",
  EMPLOYER_DASHBOARD: "/employer/dashboard",
  FIND_JOBS: "/seeker/find-jobs",
  MY_APPLICATIONS: "/seeker/applications",
  POST_JOB: "/employer/post-job",
  MANAGE_JOBS: "/employer/manage-jobs",
};

export default {
  APP_NAME,
  API_BASE_URL,
  USER_ROLES,
  APPLICATION_STATUS,
  JOB_STATUS,
  STORAGE_KEYS,
  DEMO_OTP,
  ROUTES,
};
