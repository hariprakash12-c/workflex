
import { useState } from "react";
import { Flag } from "lucide-react";

function ReportForm({
  onSubmit,
  loading = false,
  reportedUserId = "",
}) {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!reason) {
      setError("Please select a reason.");
      return;
    }

    if (description.trim().length < 10) {
      setError("Please provide at least 10 characters of detail.");
      return;
    }

    if (typeof onSubmit !== "function") {
      setError("Report submission is currently unavailable.");
      return;
    }

    try {
      await onSubmit({
        reportedUserId,
        reason,
        description: description.trim(),
      });

      setReason("");
      setDescription("");
      setSuccess("Your report has been submitted.");
    } catch (err) {
      setError(err?.message || "Unable to submit your report.");
    }
  };

  return (
    <form className="report-form" onSubmit={handleSubmit}>
      <h3>
        <Flag size={19} />
        Report an Issue
      </h3>

      <label htmlFor="report-reason">Reason</label>
      <select
        id="report-reason"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        required
      >
        <option value="">Select a reason</option>
        <option value="Fraud or scam">Fraud or scam</option>
        <option value="False job information">False job information</option>
        <option value="Harassment or inappropriate behavior">
          Harassment or inappropriate behavior
        </option>
        <option value="Payment issue">Payment issue</option>
        <option value="Safety concern">Safety concern</option>
        <option value="Other">Other</option>
      </select>

      <label htmlFor="report-description">Describe the issue</label>
      <textarea
        id="report-description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Explain what happened..."
        rows={5}
        maxLength={2000}
        required
      />

      {error && <p className="form-error" role="alert">{error}</p>}
      {success && <p className="form-success" role="status">{success}</p>}

      <button type="submit" disabled={loading}>
        <Flag size={16} />
        {loading ? "Submitting..." : "Submit Report"}
      </button>
    </form>
  );
}

export default ReportForm;
