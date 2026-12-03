
import NotificationItem from "./NotificationItem";

function NotificationList({
  notifications = [],
  onMarkRead,
  onDelete,
}) {
  return (
    <div className="notification-list">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification._id || notification.id}
          notification={notification}
          onMarkRead={onMarkRead}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default NotificationList;
