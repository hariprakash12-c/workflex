
import { Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";

function TrustHistory({ history = [] }) {
  if (!history.length) {
    return (
      <div className="trust-history-empty">
        <Clock size={28} />
        <p>No trust history available yet.</p>
      </div>
    );
  }

  const sortedHistory = [...history].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.date || 0).getTime();
    const dateB = new Date(b.createdAt || b.date || 0).getTime();

    return dateB - dateA;
  });

  const getEventIcon = (type) => {
    const normalizedType = String(type || "").toLowerCase();

    if (
      normalizedType.includes("verified") ||
      normalizedType.includes("approved") ||
      normalizedType.includes("completed")
    ) {
      return CheckCircle;
    }

    if (
      normalizedType.includes("rejected") ||
      normalizedType.includes("suspended")
    ) {
      return XCircle;
    }

    return AlertCircle;
  };

  return (
    <div className="trust-history">
      <h3>Trust Activity History</h3>

      {sortedHistory.map((item, index) => {
        const EventIcon = getEventIcon(item.type || item.status);

        const dateValue = item.createdAt || item.date;
        const date = dateValue ? new Date(dateValue) : null;

        const formattedDate =
          date && !Number.isNaN(date.getTime())
            ? date.toLocaleString("en-IN")
            : "Date not available";

        return (
          <div
            className="trust-history-item"
            key={item._id || item.id || index}
          >
            <div className="trust-history-icon">
              <EventIcon size={18} />
            </div>

            <div className="trust-history-content">
              <h4>
                {item.title ||
                  item.type ||
                  item.status ||
                  "Trust activity"}
              </h4>

              <p>
                {item.description ||
                  item.message ||
                  "Trust information was updated."}
              </p>

              <span>{formattedDate}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TrustHistory;
