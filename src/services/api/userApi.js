import api from "./api";

// Get all registered users (Admin only).
export const getUsers = async () => {
  const response = await api.get("/users");
return response;
};

export const userApi = {
  updateLocation: (userId, location) =>
    api.put(`/users/${encodeURIComponent(userId)}/location`, {
      location,
    }),
    // Admin verification actions
updateVerification: (userId, status) =>
  api.patch(
    `/users/${encodeURIComponent(userId)}/verification`,
    { status }
  ),
};

export default userApi;