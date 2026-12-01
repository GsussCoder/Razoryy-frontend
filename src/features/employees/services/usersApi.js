import { apiClient } from "../../../services/apiClient";

const normalizeUser = (user) => ({
  ...user,
  lastname: user.lastname || "",
  payoutRate: Number(user.payoutRate || 0),
  rol: String(user.role || "").toLowerCase(),
  user: user.email,
});

export const usersApi = {
  getAll: async () => (await apiClient.get("/api/users")).map(normalizeUser),
  getAllUsers: async () => (await apiClient.get("/api/users/all")).map(normalizeUser),
  createBarber: (payload) => apiClient.post("/api/users", payload),
  changePassword: (password) => apiClient.patch("/api/users/change-password", { password }),
  changeUserState: (id) => apiClient.patch(`/api/users/${id}/change-state`),
  editEmployee: (payload) => apiClient.patch(`/api/users/edit-employee`, payload),
};
