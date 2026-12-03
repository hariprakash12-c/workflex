
import api from "./api";

export const companyApi = {
  // Get reviews submitted for a company.
  getCompanyReviews: (employerId) =>
    api.get(`/reviews/company/${encodeURIComponent(employerId)}`),

  // Submit a review for a company after completing a job.
  submitCompanyReview: (reviewData) =>
    api.post("/reviews", reviewData),

  // Get jobs posted by a company.
  getCompanyJobs: (employerId) =>
    api.get(`/employer/jobs/${encodeURIComponent(employerId)}`),
};

export default companyApi;
