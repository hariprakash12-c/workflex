
import {
  Bell,
  Briefcase,
  CheckCircle,
  MessageSquare,
  Star,
  X,
} from "lucide-react";

function NotificationItem({
  notification,
  onMarkRead,
  onDelete,
}) {
  const isRead = Boolean(notification.isRead || notification.read);

  const type = String(notification.type || "").toLowerCase();
  let NotificationIcon = Bell;
  if (type.includes("application")) NotificationIcon = Briefcase;
  if (type.includes("review")) NotificationIcon = Star;
  if (type.includes("message")) NotificationIcon = MessageSquare;
  if (type.includes("success")) NotificationIcon = CheckCircle;

  const dateValue = notification.createdAt || notification.date;
  const date = dateValue ? new Date(dateValue) : null;

  const formattedDate =
    date && !Number.isNaN(date.getTime())
      ? date.toLocaleString("en-IN")
      : "";

  return (
    <article
      className={`notification-item ${isRead ? "read" : "unread"}`}
    >
      <div className="notification-item-icon">
        <NotificationIcon size={19} />
      </div>

      <div className="notification-item-content">
        <h4>{notification.title || "Notification"}</h4>

        <p>
          {notification.message ||
            notification.description ||
            "You have a new notification."}
        </p>

        {formattedDate && (
          <span className="notification-item-date">
            {formattedDate}
          </span>
        )}

        {!isRead && onMarkRead && (
          <button
            type="button"
            className="notification-mark-read"
            onClick={() => onMarkRead(notification._id || notification.id)}
          >
            Mark as read
          </button>
        )}
      </div>

      {onDelete && (
        <button
          type="button"
          className="notification-delete"
          onClick={() => onDelete(notification._id || notification.id)}
          aria-label="Delete notification"
        >
          <X size={16} />
        </button>
      )}
    </article>
  );
}

export default NotificationItem;
