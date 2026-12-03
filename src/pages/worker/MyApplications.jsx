
import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { reportApi } from "../../services/api/reportApi";

const API_URL = "http://localhost:5000/api";

function MyApplications() {
  const { currentUser } = useAuth();

  const [applications, setApplications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewRatings, setReviewRatings] = useState({});
  const [reviewComments, setReviewComments] = useState({});
  const [salaryReportValues, setSalaryReportValues] = useState({});
  const [salaryReportErrors, setSalaryReportErrors] = useState({});
  const [salaryReportSuccess, setSalaryReportSuccess] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState({});
  const [salaryReportSubmitting, setSalaryReportSubmitting] = useState({});
  const [error, setError] = useState("");

  const workerId = currentUser?._id || currentUser?.id;

  const loadApplications = useCallback(async () => {
    if (!workerId) {
      setApplications([]);
      setLoading(false);
      setError("Please log in again to view your applications.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
  `${API_URL}/applications/worker/${workerId}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load applications.");
      }

      const applicationList = Array.isArray(data) ? data : [];

      const detailedApplications = await Promise.all(
        applicationList.map(async (application) => {
          const jobId =
            typeof application.jobId === "object"
              ? application.jobId?._id
              : application.jobId;

          let job = typeof application.jobId === "object"
            ? application.jobId
            : null;

          if (jobId) {
            try {
              const jobResponse = await fetch(`${API_URL}/jobs/${jobId}`);

              if (jobResponse.ok) {
                const jobData = await jobResponse.json();
                job = jobData.job || jobData;
              }
            } catch (jobError) {
              console.error("Unable to load job details:", jobError);
            }
          }

          return {
            ...application,
            id: application._id || application.id,
            jobId,
            jobTitle:
              job?.title ||
              application.jobTitle ||
              "Job title unavailable",
            company:
              job?.company ||
              application.company ||
              "Company",
            location:
              job?.location ||
              application.location ||
              "Location not provided",
            appliedDate: application.createdAt
              ? new Date(application.createdAt).toLocaleDateString()
              : "Date unavailable",
          };
        })
      );

      setApplications(detailedApplications);

      const employerIds = [
        ...new Set(
          detailedApplications
            .map((application) => {
              const employer = application.employerId;
              return typeof employer === "object"
                ? employer?._id
                : employer;
            })
            .filter(Boolean)
        ),
      ];

      const reviewResponses = await Promise.all(
        employerIds.map(async (employerId) => {
          try {
            const response = await fetch(
              `${API_URL}/reviews/company/${employerId}`
            );

            if (!response.ok) return [];

            const data = await response.json();
            return Array.isArray(data) ? data : [];
          } catch (reviewError) {
            console.error("Unable to load reviews:", reviewError);
            return [];
          }
        })
      );

      setReviews(reviewResponses.flat());
    } catch (err) {
      console.error("Applications loading error:", err);
      setError(err.message || "Unable to load your applications.");
    } finally {
      setLoading(false);
    }
  }, [workerId]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const getEmployerId = (application) => {
    const employer = application.employerId;

    return typeof employer === "object"
      ? employer?._id
      : employer;
  };

const getExistingReview = (application) => {
  return reviews.find((review) => {
    const reviewJobId =
      typeof review.jobId === "object"
        ? review.jobId?._id
        : review.jobId;

    const reviewWorkerId =
      typeof review.workerId === "object"
        ? review.workerId?._id
        : review.workerId;

    return (
      String(reviewJobId) === String(application.jobId) &&
      String(reviewWorkerId) === String(workerId)
    );
  });
};

  const submitReview = async (application) => {
    const rating = Number(reviewRatings[application.id]);
    const comment = reviewComments[application.id]?.trim() || "";
    const employerId = getEmployerId(application);

    if (application.status !== "Completed") {
      alert("You can review a company only after completing the job.");
      return;
    }

    if (!rating || rating < 1 || rating > 5) {
      alert("Please select a star rating.");
      return;
    }

    if (!employerId || !application.jobId || !workerId) {
      alert("Required application details are missing.");
      return;
    }

    if (getExistingReview(application)) {
      alert("You have already reviewed this completed job.");
      return;
    }

    setSubmitting((previous) => ({
      ...previous,
      [application.id]: true,
    }));

    try {
      const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobId: application.jobId,
          workerId,
          employerId,
          rating,
          comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit review.");
      }

      setReviews((previous) => [
        data.review,
        ...previous,
      ]);

      setReviewRatings((previous) => ({
        ...previous,
        [application.id]: "",
      }));

      setReviewComments((previous) => ({
        ...previous,
        [application.id]: "",
      }));

      alert("Company review submitted successfully.");
    } catch (err) {
      console.error("Review submission error:", err);
      alert(err.message || "Unable to submit your review.");
    } finally {
      setSubmitting((previous) => ({
        ...previous,
        [application.id]: false,
      }));
    }
  };

  const submitSalaryReport = async (event, application) => {
    event.preventDefault();

    const values = salaryReportValues[application.id] || {};
    const promisedSalary = Number(values.promisedSalary);
    const actualSalary = Number(values.actualSalary);

    setSalaryReportErrors((previous) => ({
      ...previous,
      [application.id]: "",
    }));
    setSalaryReportSuccess((previous) => ({
      ...previous,
      [application.id]: "",
    }));

    if (
      values.promisedSalary === undefined ||
      values.promisedSalary === "" ||
      values.actualSalary === undefined ||
      values.actualSalary === ""
    ) {
      setSalaryReportErrors((previous) => ({
        ...previous,
        [application.id]: "Enter both promised and actual salary amounts.",
      }));
      return;
    }

    if (
      !Number.isFinite(promisedSalary) ||
      !Number.isFinite(actualSalary) ||
      promisedSalary < 0 ||
      actualSalary < 0
    ) {
      setSalaryReportErrors((previous) => ({
        ...previous,
        [application.id]: "Salary amounts must be valid non-negative numbers.",
      }));
      return;
    }

    if (promisedSalary <= actualSalary) {
      setSalaryReportErrors((previous) => ({
        ...previous,
        [application.id]:
          "Actual salary must be less than the promised salary to submit a report.",
      }));
      return;
    }

    setSalaryReportSubmitting((previous) => ({
      ...previous,
      [application.id]: true,
    }));

    try {
      await reportApi.createReport({
        jobId: application.jobId,
        workerId,
        promisedSalary,
        actualSalary,
        details: values.details?.trim() || "",
      });

      setSalaryReportValues((previous) => ({
        ...previous,
        [application.id]: {},
      }));
      setSalaryReportSuccess((previous) => ({
        ...previous,
        [application.id]:
          "Salary report submitted. You can track its status on My Reports.",
      }));
    } catch (err) {
      setSalaryReportErrors((previous) => ({
        ...previous,
        [application.id]: err.message || "Unable to submit salary report.",
      }));
    } finally {
      setSalaryReportSubmitting((previous) => ({
        ...previous,
        [application.id]: false,
      }));
    }
  };

  const getStatusClass = (status) => {
    if (status === "Accepted" || status === "Completed") {
      return "accepted";
    }

    if (status === "Rejected") {
      return "rejected";
    }

    return "pending";
  };

  const getStatusIcon = (status) => {
    if (status === "Accepted" || status === "Completed") {
      return <CheckCircle size={15} />;
    }

    if (status === "Rejected") {
      return <XCircle size={15} />;
    }

    return <Clock size={15} />;
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <FileText size={15} />
              APPLICATIONS
            </span>

            <h1>My Applications</h1>
            <p>Track the jobs you have applied for.</p>
          </div>
        </div>

        <div className="dashboard-section">
          {loading ? (
            <p>Loading your applications...</p>
          ) : error ? (
            <div>
              <p>{error}</p>
              <button type="button" onClick={loadApplications}>
                Try Again
              </button>
            </div>
          ) : applications.length === 0 ? (
            <div>
              <FileText size={30} />
              <h3>No applications yet</h3>
              <p>Your submitted job applications will appear here.</p>
            </div>
          ) : (
            applications.map((application) => {
              const existingReview = getExistingReview(application);

              return (
                <div
                  className="application-card"
                  key={application.id}
                >
                  <div className="application-icon">
                    <FileText size={22} />
                  </div>

                  <div className="application-info">
                    <h3>{application.jobTitle}</h3>

                    <p>{application.company}</p>

                    <span>
                      Applied on {application.appliedDate}
                    </span>

                    {application.location && (
                      <p>{application.location}</p>
                    )}
                  </div>

                  <div
                    className={`application-status ${getStatusClass(
                      application.status
                    )}`}
                  >
                    {getStatusIcon(application.status)}
                    {application.status}
                  </div>

                  {application.status === "Completed" && (
                    <>
                      <div
                        className="dashboard-section"
                        style={{
                          width: "100%",
                          marginTop: "16px",
                        }}
                      >
                      {existingReview ? (
                        <div>
                          <h3>Your Company Review</h3>
                          <p>
                            <CheckCircle
                              size={16}
                              style={{
                                display: "inline",
                                marginRight: "6px",
                              }}
                            />
                            You have reviewed this completed job.
                          </p>

                          <div className="review-stars">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={
                                  star <= Number(existingReview.rating)
                                    ? "filled"
                                    : "empty"
                                }
                              >
                                {star <= Number(existingReview.rating)
                                  ? "★"
                                  : "☆"}
                              </span>
                            ))}
                          </div>

                          <p>{existingReview.comment}</p>
                        </div>
                      ) : (
                        <div>
                          <h3>
                            Review {application.company}
                          </h3>

                          <p>
                            How was your experience working with this company?
                          </p>

                          <div
                            style={{
                              display: "flex",
                              gap: "8px",
                              margin: "12px 0",
                            }}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                aria-label={`Rate ${star} stars`}
                                onClick={() =>
                                  setReviewRatings((previous) => ({
                                    ...previous,
                                    [application.id]: star,
                                  }))
                                }
                                style={{
                                  border: "none",
                                  background: "transparent",
                                  cursor: "pointer",
                                  color:
                                    star <=
                                    (reviewRatings[application.id] || 0)
                                      ? "#f59e0b"
                                      : "#9ca3af",
                                  fontSize: "28px",
                                }}
                              >
                                ★
                              </button>
                            ))}
                          </div>

                          <textarea
                            placeholder="Write your company review..."
                            value={reviewComments[application.id] || ""}
                            onChange={(event) =>
                              setReviewComments((previous) => ({
                                ...previous,
                                [application.id]: event.target.value,
                              }))
                            }
                            rows={3}
                            style={{
                              width: "100%",
                              padding: "12px",
                              marginBottom: "12px",
                            }}
                          />

                          <button
                            type="button"
                            disabled={Boolean(submitting[application.id])}
                            onClick={() => submitReview(application)}
                          >
                            {submitting[application.id]
                              ? "Submitting..."
                              : "Submit Review"}
                          </button>
                        </div>
                      )}
                      </div>

                      <div
                        className="dashboard-section"
                        style={{
                          width: "100%",
                          marginTop: "16px",
                        }}
                      >
                        <form
                          onSubmit={(event) =>
                            submitSalaryReport(event, application)
                          }
                        >
                          <h3>Report a Salary Difference</h3>
                          <p>
                            Report this completed job if you received less than
                            the promised salary.
                          </p>

                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "12px",
                            }}
                          >
                            <label>
                              Promised salary
                              <input
                                type="number"
                                min="0"
                                step="any"
                                required
                                value={
                                  salaryReportValues[application.id]
                                    ?.promisedSalary ?? ""
                                }
                                onChange={(event) =>
                                  setSalaryReportValues((previous) => ({
                                    ...previous,
                                    [application.id]: {
                                      ...previous[application.id],
                                      promisedSalary: event.target.value,
                                    },
                                  }))
                                }
                              />
                            </label>

                            <label>
                              Actual salary
                              <input
                                type="number"
                                min="0"
                                step="any"
                                required
                                value={
                                  salaryReportValues[application.id]
                                    ?.actualSalary ?? ""
                                }
                                onChange={(event) =>
                                  setSalaryReportValues((previous) => ({
                                    ...previous,
                                    [application.id]: {
                                      ...previous[application.id],
                                      actualSalary: event.target.value,
                                    },
                                  }))
                                }
                              />
                            </label>
                          </div>

                          <label>
                            Details (optional)
                            <textarea
                              rows={3}
                              maxLength={2000}
                              value={
                                salaryReportValues[application.id]?.details ||
                                ""
                              }
                              onChange={(event) =>
                                setSalaryReportValues((previous) => ({
                                  ...previous,
                                  [application.id]: {
                                    ...previous[application.id],
                                    details: event.target.value,
                                  },
                                }))
                              }
                            />
                          </label>

                          {salaryReportErrors[application.id] && (
                            <p role="alert">
                              {salaryReportErrors[application.id]}
                            </p>
                          )}
                          {salaryReportSuccess[application.id] && (
                            <p role="status">
                              {salaryReportSuccess[application.id]}
                            </p>
                          )}

                          <button
                            type="submit"
                            disabled={
                              Boolean(salaryReportSubmitting[application.id])
                            }
                          >
                            {salaryReportSubmitting[application.id]
                              ? "Submitting..."
                              : "Submit Salary Report"}
                          </button>
                        </form>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default MyApplications;
