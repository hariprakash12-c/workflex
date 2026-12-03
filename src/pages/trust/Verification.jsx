
import { useEffect, useState } from "react";
import { ShieldCheck, Clock, AlertCircle } from "lucide-react";
import { getCurrentUser } from "../../services/auth/authService";

function Verification() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <main className="trust-verification-page">
        <p>Loading verification information...</p>
      </main>
    );
  }

  const status = String(
    user?.verificationStatus || "unverified"
  ).toLowerCase();

  const isVerified = status === "verified";
  const isPending = status === "pending";

  return (
    <main className="trust-verification-page">
      <header className="trust-page-header">
        <h1>
          <ShieldCheck size={27} />
          Account Verification
        </h1>
        <p>Check your WorkFlex account verification status.</p>
      </header>

      <section className="trust-verification-card">
        <div
          className={`trust-verification-icon ${
            isVerified
              ? "verified"
              : isPending
                ? "pending"
                : "unverified"
          }`}
        >
          {isVerified ? (
            <ShieldCheck size={42} />
          ) : isPending ? (
            <Clock size={42} />
          ) : (
            <AlertCircle size={42} />
          )}
        </div>

        <h2>
          {isVerified
            ? "Account Verified"
            : isPending
              ? "Verification Pending"
              : "Not Yet Verified"}
        </h2>

        <p>
          {isVerified
            ? "Your account is marked as verified."
            : isPending
              ? "Your verification is waiting for review."
              : "Your account has not been marked as verified yet."}
        </p>

        <div className="trust-verification-details">
          <p>
            <strong>Name:</strong>{" "}
            {user?.name || user?.fullName || "Not provided"}
          </p>
          <p>
            <strong>Email:</strong>{" "}
            {user?.email || user?.gmail || "Not provided"}
          </p>
          <p>
            <strong>Role:</strong> {user?.role || "Not provided"}
          </p>
          <p>
            <strong>Status:</strong> {status}
          </p>
        </div>
      </section>

      <p className="trust-verification-note">
        This page displays the verification status saved in your account.
        It does not submit or approve verification documents.
      </p>
    </main>
  );
}

export default Verification;
