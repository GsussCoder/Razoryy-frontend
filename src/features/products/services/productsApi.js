import { apiClient } from "../../../lib/apiClient";

const BASE_URL = "/api/v1/products";

export const productsApi = {
  getAll: async () => await apiClient.get(`${BASE_URL}`),
  create: (data) =>
    apiClient.post(`${BASE_URL}`, {
      name: data.name || data.productName,
      price: data.price,
    }),
  update: (id, data) =>
    apiClient.patch(`${BASE_URL}/${id}`, {
      name: data.name || data.productName,
      price: data.price,
    }),
  changeState: (id) => apiClient.patch(`${BASE_URL}/${id}/state`),
};
