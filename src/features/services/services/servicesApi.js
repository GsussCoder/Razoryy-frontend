import { apiClient } from "../../../services/apiClient";

const normalize = (service) => ({ ...service, name: service.nameService });
const payload = (data) => ({
  branchId: data.branchId || null, // TODO: seleccionar sucursal en el panel.
  nameService: data.nameService || data.name,
  description: data.description || "",
  price: data.price,
  duration: data.duration,
});

export const servicesApi = {
  getAll: async () => (await apiClient.get("/api/barberServices")).map(normalize),
  create: (data) => apiClient.post("/api/barberServices", payload(data)),
  update: (id, data) => apiClient.patch(`/api/barberServices/${id}`, payload(data)),
  delete: (id) => apiClient.delete(`/api/barberServices/${id}`),
};
