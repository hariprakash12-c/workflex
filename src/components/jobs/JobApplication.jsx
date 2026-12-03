
import { useState } from "react";
import { Send } from "lucide-react";

function JobApplication({ job, onSubmit, loading = false }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!job?._id && !job?.id) {
      setError("Job information is missing.");
      return;
    }

    if (typeof onSubmit !== "function") {
      setError("Application submission is currently unavailable.");
      return;
    }

    try {
      await onSubmit({
        jobId: job._id || job.id,
        message: message.trim(),
      });

      setMessage("");
    } catch (err) {
      setError(err?.message || "Unable to submit your application.");
    }
  };

  return (
    <form className="job-application-form" onSubmit={handleSubmit}>
      <h3>Apply for this Job</h3>

      <label htmlFor="application-message">
        Why are you suitable for this job?
      </label>

      <textarea
        id="application-message"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Introduce yourself and mention your relevant skills..."
        rows={4}
        maxLength={1000}
      />

      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading}>
        <Send size={16} />
        {loading ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}

export default JobApplication;
