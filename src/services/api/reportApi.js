
import api from "./api";

export const reportApi = {
  // Get salary reports for a worker.
  getWorkerReports: (workerId) =>
    api.get(`/salary-reports/worker/${encodeURIComponent(workerId)}`),

  // Get salary reports for an employer.
  getEmployerReports: (employerId) =>
    api.get(`/salary-reports/employer/${encodeURIComponent(employerId)}`),
  // Get all salary reports for Admin.
getAdminReports: () =>
  api.get("/salary-reports/admin/all"),

  // Create a salary report.
  createReport: (reportData) =>
    api.post("/salary-reports", reportData),
};

export default reportApi;
