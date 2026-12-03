
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "./AuthContext";
import notificationApi from "../services/api/notificationApi";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { currentUser } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load notifications from MongoDB
  const loadNotifications = useCallback(async () => {
    if (!currentUser) {
      setNotifications([]);
      return;
    }

    try {
      setLoading(true);

      const response = await notificationApi.getNotifications();

      setNotifications(response.notifications || []);
    } catch (error) {
      console.error("Failed to load notifications:", error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Create notification
  const addNotification = useCallback(
    async (message, type = "info") => {
      if (!message || !currentUser) return;

      try {
        const response = await notificationApi.createNotification({
          message,
          type,
        });

        if (response.notification) {
          setNotifications((previous) => [
            response.notification,
            ...previous,
          ]);
        }
      } catch (error) {
        console.error("Failed to create notification:", error);
      }
    },
    [currentUser]
  );

  // Mark one notification as read
  const markAsRead = useCallback(async (id) => {
    try {
      await notificationApi.markAsRead(id);

      setNotifications((previous) =>
        previous.map((item) =>
          (item._id || item.id) === id
            ? { ...item, read: true }
            : item
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    try {
      await notificationApi.markAllAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, read: true }))
      );
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  }, []);

  // Delete one notification
  const removeNotification = useCallback(async (id) => {
    try {
      await notificationApi.deleteNotification(id);

      setNotifications((previous) =>
        previous.filter((item) => (item._id || item.id) !== id)
      );
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  }, []);

  // Clear all notifications
  const clearNotifications = useCallback(async () => {
    try {
      await notificationApi.clearNotifications();
      setNotifications([]);
    } catch (error) {
      console.error("Failed to clear notifications:", error);
    }
  }, []);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      addNotification,
      loadNotifications,
      markAsRead,
      markAllAsRead,
      removeNotification,
      clearNotifications,
    }),
    [
      notifications,
      unreadCount,
      loading,
      addNotification,
      loadNotifications,
      markAsRead,
      markAllAsRead,
      removeNotification,
      clearNotifications,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider."
    );
  }

  return context;
};

export default NotificationContext;
