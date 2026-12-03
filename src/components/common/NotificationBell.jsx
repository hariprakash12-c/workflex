
import { useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
  BriefcaseBusiness,
  BellRing,
} from "lucide-react";
import { useNotifications } from "../../context/NotificationContext";
import "./NotificationBell.css";

function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearNotifications,
  } = useNotifications();

  return (
    <div className="notification-wrapper">
      <button
        type="button"
        className={`notification-bell ${unreadCount > 0 ? "has-unread" : ""}`}
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Open notifications"
        aria-expanded={isOpen}
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            className="notification-overlay"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
          />

          <div
  className="notification-panel"
  onClick={(event) => event.stopPropagation()}
>
            <div className="notification-header">
              <div>
                <h3>Notifications</h3>
                <p>
                  {unreadCount > 0
                    ? `${unreadCount} unread notifications`
                    : "You're all caught up!"}
                </p>
              </div>

              <button
                className="notification-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            {notifications.length > 0 && (
              <div className="notification-toolbar">
                <span>Recent activity</span>

                <button
                  type="button"
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                >
                  <CheckCheck size={15} />
                  Mark all read
                </button>
              </div>
            )}

            <div className="notification-list">
              {notifications.length === 0 ? (
                <div className="notification-empty">
                  <div className="notification-empty-icon">
                    <BellRing size={30} />
                  </div>
                  <h4>No notifications yet</h4>
                  <p>
                    New job applications and updates will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification._id || notification.id}
                    className={`notification-card ${
                      !notification.read ? "unread" : ""
                    }`}
                  >
                    <div className="notification-icon">
                      <BriefcaseBusiness size={19} />
                    </div>

                    <div className="notification-content">
                      <p className="notification-message">
                        {notification.message}
                      </p>

                      <div className="notification-meta">
                        <span>
                          {notification.createdAt
                            ? new Date(
                                notification.createdAt
                              ).toLocaleString([], {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })
                            : notification.type || "Update"}
                        </span>

                        {!notification.read && (
                          <span className="notification-unread-dot" />
                        )}
                      </div>

                      <div className="notification-actions">
                        {!notification.read && (
                          <button
                            type="button"
                            onClick={() =>
                              markAsRead(
                                notification._id || notification.id
                              )
                            }
                          >
                            Mark as read
                          </button>
                        )}

                        <button
  type="button"
  className="notification-delete"
  onClick={(event) => {
    event.preventDefault();
    event.stopPropagation();
    removeNotification(notification._id || notification.id);
  }}
>
  <Trash2 size={14} />
  Delete
</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {notifications.length > 0 && (
              <div className="notification-footer">
                <button
                  type="button"
                  onClick={clearNotifications}
                >
                  <Trash2 size={15} />
                  Clear all notifications
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default NotificationBell;
