
import { useEffect, useState } from "react";
import { ShieldCheck, Clock, Users, CheckCircle, XCircle } from "lucide-react";
import { getUsers, userApi } from "../../services/api/userApi";

function VerificationRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRequests() {
      try {
        const response = await getUsers();

        const users = Array.isArray(response)
          ? response
          : response?.users || response?.data || [];

        const pending = users.filter(
          (user) =>
            String(user.verificationStatus || "pending").toLowerCase() ===
            "pending"
        );

        if (active) setRequests(pending);
      } catch {
        if (active) {
          setError("Unable to load verification information.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRequests();

    return () => {
      active = false;
    };
  }, []);

  const handleVerification = async (userId, status) => {
    try {
      setUpdatingId(userId);
      setError("");

      await userApi.updateVerification(userId, status);

      setRequests((previous) =>
        previous.filter((user) => (user._id || user.id) !== userId)
      );
    } catch (err) {
      setError(err.message || "Unable to update verification status.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <main className="admin-verification-requests">
      <header className="admin-page-header">
        <h1>
          <ShieldCheck size={26} />
          Verification Requests
        </h1>
        <p>Review and approve or reject pending accounts.</p>
      </header>

      {loading ? (
        <p>Loading verification requests...</p>
      ) : error && requests.length === 0 ? (
        <p role="alert">{error}</p>
      ) : requests.length === 0 ? (
        <section className="admin-empty-state">
          <ShieldCheck size={35} />
          <h2>No Pending Verifications</h2>
          <p>There are no pending accounts to review.</p>
        </section>
      ) : (
        <section className="admin-verification-list">
          {requests.map((user) => {
            const userId = user._id || user.id;

            return (
              <article
                className="admin-verification-card"
                key={userId || user.email || user.gmail}
              >
                <div className="admin-verification-icon">
                  <Users size={23} />
                </div>

                <div className="admin-verification-info">
                  <h2>
                    {user.companyName || user.name || user.fullName || "User"}
                  </h2>
                  <p>{user.email || user.gmail || "Email not provided"}</p>
                  <span>Role: {user.role || "Not specified"}</span>
                </div>

                <span className="admin-verification-pending">
                  <Clock size={15} />
                  Pending review
                </span>

                <div className="admin-verification-actions">
                  <button
                    type="button"
                    disabled={updatingId === userId}
                    onClick={() => handleVerification(userId, "verified")}
                  >
                    <CheckCircle size={16} />
                    Approve
                  </button>

                  <button
                    type="button"
                    disabled={updatingId === userId}
                    onClick={() => handleVerification(userId, "rejected")}
                  >
                    <XCircle size={16} />
                    Reject
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {error && requests.length > 0 && (
        <p role="alert">{error}</p>
      )}

      <p className="admin-verification-note">
        Approved and rejected accounts will be removed from the pending list.
      </p>
    </main>
  );
}

export default VerificationRequests;
