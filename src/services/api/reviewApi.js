
import api from "./api";

export const reviewApi = {
  // Get all reviews (Admin only).
getAdminReviews: () => api.get("/reviews/admin/all"),
  // Get reviews for a company.
  getCompanyReviews: (employerId) =>
    api.get(`/reviews/company/${encodeURIComponent(employerId)}`),

  // Submit a company review after completing a job.
  submitCompanyReview: (reviewData) =>
    api.post("/reviews", reviewData),

  // Get reviews received by a worker.
  getWorkerReviews: (workerId) =>
    api.get(`/worker-reviews/worker/${encodeURIComponent(workerId)}`),

  // Submit a worker review.
  submitWorkerReview: (reviewData) =>
    api.post("/worker-reviews", reviewData),
};

export default reviewApi;
