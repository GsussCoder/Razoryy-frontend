import { apiClient } from "../../../../lib/apiClient";

export const payrollsApi = {
  getPending: () => apiClient.get("/api/v1/payrolls"),
  getById: (id) => apiClient.get(`/api/v1/payrolls/${id}`),
};
