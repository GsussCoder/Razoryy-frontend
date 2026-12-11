import { apiClient } from "../../../lib/apiClient";

const BASE_URL = "/api/v1/inventory";

export const inventoryApi = {
  getByBranch: async (branchId) => {
    const query = branchId ? `?branchId=${encodeURIComponent(branchId)}` : "";
    const response = await apiClient.get(`${BASE_URL}${query}`);
    return Array.isArray(response) ? response : (response?.data ?? []);
  },

  setStock: async ({ branchId, productId, stock }) => {
    const response = await apiClient.put(`${BASE_URL}`, {
      branchId,
      productId,
      stock: Number(stock),
    });

    return response.data;
  },
};
