
import { Bell, CheckCheck, X } from "lucide-react";
import NotificationList from "./NotificationList";

function NotificationDropdown({
  notifications = [],
  onClose,
  onMarkRead,
  onMarkAllRead,
  onClear,
}) {
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead && !notification.read
  ).length;

  return (
    <div className="notification-dropdown">
      <div className="notification-dropdown-header">
        <div>
          <h3>Notifications</h3>
          <span>
            {unreadCount} unread
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close notifications"
        >
          <X size={18} />
        </button>
      </div>

      <div className="notification-dropdown-actions">
        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={15} />
          Mark all as read
        </button>

        {onClear && (
          <button type="button" onClick={onClear}>
            Clear all
          </button>
        )}
      </div>

      {notifications.length > 0 ? (
        <NotificationList
          notifications={notifications}
          onMarkRead={onMarkRead}
        />
      ) : (
        <div className="notification-empty">
          <Bell size={28} />
          <p>No notifications yet</p>
        </div>
      )}
    </div>
  );
}

export default NotificationDropdown;
