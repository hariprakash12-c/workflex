
import api from "./api";

export const applicationApi = {
  // Get all applications submitted by a worker.
  getWorkerApplications: (workerId) =>
    api.get(`/applications/worker/${encodeURIComponent(workerId)}`),

  // Get applications received by an employer.
  getEmployerApplications: (employerId) =>
    api.get(`/applications/employer/${encodeURIComponent(employerId)}`),

  // Submit a job application.
  applyForJob: (applicationData) =>
    api.post("/applications", applicationData),

  // Update an application's status.
  updateApplicationStatus: (applicationId, status) =>
    api.patch(`/applications/${encodeURIComponent(applicationId)}/status`, {
      status,
    }),

  // Get one application by ID.
  getApplicationById: (applicationId) =>
    api.get(`/applications/${encodeURIComponent(applicationId)}`),
};

export default applicationApi;
