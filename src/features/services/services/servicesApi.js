import { apiClient } from "../../../lib/apiClient";

const normalize = (service) => ({ ...service, name: service.nameService });
const payload = (data) => ({
  branchId: data.branchId || null, // TODO: seleccionar sucursal en el panel.
  nameService: data.nameService || data.name,
  description: data.description || "",
  price: data.price,
  duration: data.duration,
});

const BASE_URL = "/api/v1/service-offerings";

export const servicesApi = {
  getAll: async () => (await apiClient.get(`${BASE_URL}`)).map(normalize),
  create: (data) => apiClient.post(`${BASE_URL}`, payload(data)),
  update: (id, data) => apiClient.patch(`${BASE_URL}/${id}`, payload(data)),
  toggleActive: (id) => apiClient.patch(`${BASE_URL}/${id}/handle-active`),
};
