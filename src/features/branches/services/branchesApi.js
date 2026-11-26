import { apiClient } from "../../../services/apiClient";

export const branchesApi = {
    getAll: async () => (await apiClient.get("/api/v1/branches")),
    createBranch: async (payload) => (await apiClient.post("/api/v1/branches", payload)),
    changeBranchState: async (branchId) => (await apiClient.patch(`/api/v1/branches/${branchId}/change-state`)),
}