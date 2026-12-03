
import api from "./api";

const notificationApi = {
  getNotifications: () =>
    api.get("/notifications"),

  createNotification: (data) =>
    api.post("/notifications", data),

  markAsRead: (id) =>
    api.patch(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.patch("/notifications/read-all"),

  deleteNotification: (id) =>
    api.delete(`/notifications/${id}`),

  clearNotifications: () =>
    api.delete("/notifications/clear"),
};

export default notificationApi;
