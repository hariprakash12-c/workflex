
import { useState } from "react";
import { CalendarCheck, Save } from "lucide-react";

function WorkerAvailability({
  availability = {},
  onSave,
  loading = false,
}) {
  const [available, setAvailable] = useState(
    availability.available ?? true
  );

  const [startDate, setStartDate] = useState(
    availability.startDate
      ? String(availability.startDate).slice(0, 10)
      : ""
  );

  const [endDate, setEndDate] = useState(
    availability.endDate
      ? String(availability.endDate).slice(0, 10)
      : ""
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (startDate && endDate && endDate < startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    if (typeof onSave !== "function") {
      setError("Availability saving is not connected yet.");
      return;
    }

    try {
      await onSave({
        available,
        startDate: startDate || null,
        endDate: endDate || null,
      });

      setSuccess("Availability updated successfully.");
    } catch (err) {
      setError(err?.message || "Unable to update availability.");
    }
  };

  return (
    <form className="worker-availability" onSubmit={handleSubmit}>
      <h3>
        <CalendarCheck size={21} />
        My Availability
      </h3>

      <label className="availability-toggle">
        <input
          type="checkbox"
          checked={available}
          onChange={(event) => setAvailable(event.target.checked)}
        />
        I am currently available for work
      </label>

      <label htmlFor="availability-start">Available from</label>
      <input
        id="availability-start"
        type="date"
        value={startDate}
        onChange={(event) => setStartDate(event.target.value)}
      />

      <label htmlFor="availability-end">Available until</label>
      <input
        id="availability-end"
        type="date"
        min={startDate || undefined}
        value={endDate}
        onChange={(event) => setEndDate(event.target.value)}
      />

      {error && <p className="form-error" role="alert">{error}</p>}
      {success && <p className="form-success" role="status">{success}</p>}

      <button type="submit" disabled={loading}>
        <Save size={16} />
        {loading ? "Saving..." : "Save Availability"}
      </button>
    </form>
  );
}

export default WorkerAvailability;
