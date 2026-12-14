import { apiClient } from "../../../lib/apiClient";
import { ENV } from "../../../config/env";

export const GOOGLE_AUTH_URL = `${ENV.API_URL}/oauth2/authorization/google`;

export const authApi = {
  login: (email, password) => apiClient.post("/api/auth/login", { email, password }),
  logout: () => apiClient.post("/api/auth/logout"),
  register: (payload) => apiClient.post("/api/auth/register", payload),
  me: () => apiClient.get("/api/auth/me"),
  googlePending: () => apiClient.get("/api/auth/google/pending"),
  registerGoogle: (payload) => apiClient.post("/api/auth/register/google", payload),
};
