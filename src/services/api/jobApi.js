
import api from "./api";
// Get all jobs for the Admin Dashboard.
export const getJobs = () => api.get("/jobs");
export const jobApi = {
  // Get all available jobs.
  getAllJobs: () => api.get("/jobs"),

  // Get one job by ID.
  getJobById: (jobId) =>
    api.get(`/jobs/${encodeURIComponent(jobId)}`),

  // Get jobs posted by an employer.
  getEmployerJobs: (employerId) =>
    api.get(`/employer/jobs/${encodeURIComponent(employerId)}`),

  // Create a job.
  createJob: (jobData) =>
    api.post("/employer/jobs", jobData),

  // Update a job.
  updateJob: (jobId, jobData) =>
    api.put(`/employer/jobs/${encodeURIComponent(jobId)}`, jobData),

  // Delete a job.
  deleteJob: (jobId) =>
    api.delete(`/employer/jobs/delete/${encodeURIComponent(jobId)}`),

  // Mark a job as completed.
  completeJob: (jobId) =>
    api.patch(`/employer/jobs/complete/${encodeURIComponent(jobId)}`),
};

export default jobApi;
