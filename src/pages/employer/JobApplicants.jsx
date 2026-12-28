
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  User,
  Star,
  ShieldCheck,
  CheckCircle,
  XCircle,
} from "lucide-react";

const API_URL = "https://workflex-lpv2.onrender.com/api";

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || value.workerId || "");
  }
  return String(value);
};

const getWorkerId = (application) => getId(application?.workerId);

function calculateWorkerTrust(application, worker, completedJobs, allReviews) {
  const workerId = getWorkerId(application) || getId(worker?._id || worker?.id);
  const reviews = allReviews.filter(
    (review) => getId(review.workerId) === workerId
  );

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "N/A";

  const phonePoints = worker?.phoneVerified === true ? 20 : 0;
  const reviewPoints =
    averageRating === "N/A"
      ? 0
      : Math.round((Number(averageRating) / 5) * 50);

  const completedJobPoints = Math.min(completedJobs * 10, 30);

  return {
    averageRating,
    trustScore: phonePoints + reviewPoints + completedJobPoints,
    completedJobs,
  };
}

function JobApplicants() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [workerData, setWorkerData] = useState({});
  const [completedCounts, setCompletedCounts] = useState({});
  const [workerReviews, setWorkerReviews] = useState([]);
  const [workerReviewsError, setWorkerReviewsError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    const loadApplications = async () => {
      try {
        const currentUser = JSON.parse(
          localStorage.getItem("workflex_current_user") || "null"
        );

        const employerId = getId(currentUser?._id || currentUser?.id);

        if (!employerId) {
          alert("Company ID not found. Please log in again.");
          return;
        }

       const response = await fetch(
  `${API_URL}/applications/employer/${employerId}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load applicants.");
        }

        const applicationList = Array.isArray(data)
          ? data
          : data.applications || [];

        setApplications(applicationList);

        const workerIds = [
          ...new Set(applicationList.map(getWorkerId).filter(Boolean)),
        ];

        const [workerResults, reviewResults] = await Promise.all([
          Promise.all(
            workerIds.map(async (workerId) => {
              try {
                const workerResponse = await fetch(
                  `${API_URL}/users/${workerId}`
                );

                if (!workerResponse.ok) return [workerId, null];

                const result = await workerResponse.json();
                return [workerId, result.user || result];
              } catch {
                return [workerId, null];
              }
            })
          ),
          Promise.all(
            workerIds.map(async (workerId) => {
              try {
                const reviewResponse = await fetch(
                  `${API_URL}/worker-reviews/worker/${workerId}`
                );
                const result = await reviewResponse.json();

                if (!reviewResponse.ok) {
                  throw new Error(
                    result.message || "Failed to load worker reviews."
                  );
                }

                return {
                  reviews: Array.isArray(result) ? result : [],
                  error: "",
                };
              } catch (error) {
                return {
                  reviews: [],
                  error: error.message || "Failed to load worker reviews.",
                };
              }
            })
          ),
        ]);

        setWorkerData(Object.fromEntries(workerResults));
        setWorkerReviews(reviewResults.flatMap((result) => result.reviews));
        setWorkerReviewsError(
          reviewResults
            .map((result) => result.error)
            .filter(Boolean)
            .join(" ")
        );

        const countResults = await Promise.all(
          workerIds.map(async (workerId) => {
            try {
             const countResponse = await fetch(
  `${API_URL}/applications/worker/${workerId}/completed-count`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
  }
);

              if (!countResponse.ok) {
                return [workerId, { count: 0, ids: [] }];
              }

              const result = await countResponse.json();

              return [
                workerId,
                {
                  count: Number(result.completedJobs || 0),
                },
              ];
            } catch {
              return [workerId, { count: 0 }];
            }
          })
        );

        const counts = {};

        countResults.forEach(([workerId, result]) => {
          counts[workerId] = result.count;
        });

        setCompletedCounts(counts);
      } catch (error) {
        console.error("Load applicants error:", error);
        alert(error.message || "Could not load applicants.");
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, []);

  const updateStatus = async (application, newStatus) => {
    const applicationId = getId(
      application._id || application.id || application.applicationId
    );

    if (!applicationId) {
      alert("Application ID not found.");
      return;
    }

    if (
      (newStatus === "Accepted" || newStatus === "Rejected") &&
      application.status !== "Pending"
    ) {
      alert("Only Pending applications can be accepted or rejected.");
      return;
    }

    if (newStatus === "Completed" && application.status !== "Accepted") {
      alert("Accept the application before marking it Completed.");
      return;
    }

    setUpdatingId(applicationId);

    try {
     const response = await fetch(
  `${API_URL}/applications/${applicationId}/status`,
  {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("workflex_token")}`,
    },
    body: JSON.stringify({ status: newStatus }),
  }
);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update application.");
      }

      const updatedStatus =
        result.application?.status || newStatus;

      setApplications((previous) =>
        previous.map((item) =>
          getId(item._id || item.id) === applicationId
            ? { ...item, status: updatedStatus }
            : item
        )
      );

      if (updatedStatus === "Completed") {
        const workerId = getWorkerId(application);

        if (workerId) {
          try {
            const countResponse = await fetch(
              `${API_URL}/applications/worker/${workerId}/completed-count`
            );

            if (countResponse.ok) {
              const countData = await countResponse.json();

              setCompletedCounts((previous) => ({
                ...previous,
                [workerId]: Number(countData.completedJobs || 0),
              }));

            }
          } catch (error) {
            console.error("Could not refresh completed job count:", error);
          }
        }
      }

      alert(`Application ${newStatus.toLowerCase()} successfully.`);
    } catch (error) {
      console.error("Update status error:", error);
      alert(error.message || "Could not update application status.");
    } finally {
      setUpdatingId("");
    }
  };

  const openApplicantDetails = (application, worker) => {
    const workerId = getWorkerId(application);

    const selectedApplication = {
      ...application,
      jobId: getId(application.jobId),
employerId: getId(application.employerId),
      workerId: {
        ...(typeof application.workerId === "object"
          ? application.workerId
          : {}),
        _id: workerId,
        name:
          worker?.name ||
          worker?.fullName ||
          application.workerName ||
          "",
        gmail:
          worker?.gmail ||
          worker?.email ||
          application.workerEmail ||
          "",
        phone: worker?.phone || "",
        location:
          worker?.location ||
          application.workerLocation ||
          "",
        phoneVerified: worker?.phoneVerified || false,
        profilePhoto: worker?.profilePhoto || application.workerId?.profilePhoto || "",
      },
    };

    localStorage.setItem(
      "workflex_selected_application",
      JSON.stringify(selectedApplication)
    );

    navigate("/employer/applicant-details");
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-badge">
              <Users size={15} />
              APPLICANTS
            </span>
            <h1>Job Applicants</h1>
            <p>Review workers who applied for your jobs.</p>
          </div>
        </div>

        <div className="dashboard-section">
          {workerReviewsError && (
            <p role="alert">
              Worker review data is unavailable: {workerReviewsError}
            </p>
          )}

          {loading ? (
            <p>Loading applicants...</p>
          ) : applications.length === 0 ? (
            <p>No applicants yet.</p>
          ) : (
            applications.map((application) => {
              const workerId = getWorkerId(application);
              const worker = workerData[String(workerId)] || (
                typeof application.workerId === "object"
                  ? application.workerId
                  : {}
              );

              const trust = calculateWorkerTrust(
                application,
                worker,
                completedCounts[String(workerId)] || 0,
                workerReviews
              );

              const applicationId = getId(
                application._id || application.id
              );

              const workerName =
                worker?.name ||
                worker?.fullName ||
                application.workerName ||
                "Worker";

              const jobTitle =
                application.jobTitle ||
                application.jobId?.title ||
                "Job";

              return (
                <div
                  className="applicant-card"
                  key={applicationId}
                >
                <div className="applicant-avatar">
  {(
    typeof application.workerId?.profilePhoto === "string"
      ? application.workerId.profilePhoto
      : application.workerId?.profilePhoto?.url
  ) ? (
    <img
      src={
        typeof application.workerId?.profilePhoto === "string"
          ? application.workerId.profilePhoto
          : application.workerId.profilePhoto.url
      }
      alt="Worker profile"
    />
  ) : (
    <User size={24} />
  )}
</div>

                  <div className="applicant-info">
                    <h3>{workerName}</h3>
                    <p>{jobTitle}</p>

                    <div className="applicant-meta">
                      <span>
                        <Star size={15} />
                        {trust.averageRating === "N/A"
                          ? "New Worker"
                          : `${trust.averageRating} Rating`}
                      </span>

                      <span>
                        <ShieldCheck size={15} />
                        Trust Score {trust.trustScore}/100
                      </span>
                    </div>

                    <small>
                      Completed Jobs: {trust.completedJobs}
                    </small>
                    <br />
                    <small>Status: {application.status || "Pending"}</small>
                  </div>

                  <div className="applicant-actions">
                    <button
                      type="button"
                      className="dashboard-outline-btn"
                      onClick={() =>
                        openApplicantDetails(application, worker)
                      }
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      className="applicant-accept"
                      disabled={
                        application.status !== "Pending" ||
                        updatingId === applicationId
                      }
                      onClick={() =>
                        updateStatus(application, "Accepted")
                      }
                    >
                      <CheckCircle size={16} />
                      Accept
                    </button>

                    <button
                      type="button"
                      className="applicant-reject"
                      disabled={
                        application.status !== "Pending" ||
                        updatingId === applicationId
                      }
                      onClick={() =>
                        updateStatus(application, "Rejected")
                      }
                    >
                      <XCircle size={16} />
                      Reject
                    </button>

                    <button
                      type="button"
                      className="applicant-accept"
                      disabled={
                        application.status !== "Accepted" ||
                        updatingId === applicationId
                      }
                      onClick={() =>
                        updateStatus(application, "Completed")
                      }
                    >
                      <CheckCircle size={16} />
                      Mark as Completed
                    </button>

                    {updatingId === applicationId && (
                      <small>Updating...</small>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default JobApplicants;
