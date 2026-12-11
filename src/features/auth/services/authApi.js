import { apiClient } from "../../../lib/apiClient";

export const authApi = {
  login: (email, password) => apiClient.post("/api/auth/login", { email, password }),
  logout: () => apiClient.post("/api/auth/logout"),
  register: (payload) => apiClient.post("/api/auth/register", payload),
};
