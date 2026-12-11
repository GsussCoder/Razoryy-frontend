import { apiClient } from "../../../lib/apiClient";

// El backend responde { id, name, slug, planName, planPrice, planExpirationDate, isActive }.
// Se exponen alias para no tocar las tablas/páginas del superadmin.
const normalizeTenant = (t) => ({
  ...t,
  barberName: t.name,
  membership: t.planName,
  membershipPrice: t.planPrice,
});

// GET /api/v1/tenants/{slug} (público): { tenantId, tenantName, slug, logoUrl, services[], employees[], branches[] }.
// Trae solo servicios activos, empleados activos (rol EMPLOYEE, con branchId) y sucursales activas.
const normalizeCatalog = (data) => ({
  tenantId: data?.tenantId ?? null,
  tenantName: data?.tenantName ?? "",
  slug: data?.slug ?? "",
  services: (data?.services ?? []).map((s) => ({ ...s, price: Number(s.price) || 0, duration: Number(s.duration) || 0 })),
  employees: data?.employees ?? [],
  branches: data?.branches ?? [],
});

export const tenantsApi = {
  getPublicCatalog: async (slug) => normalizeCatalog(await apiClient.get(`/api/v1/tenants/${encodeURIComponent(slug)}`)),

  getAll: async () => {
    const list = await apiClient.get("/api/v1/tenants");
    return (Array.isArray(list) ? list : []).map(normalizeTenant);
  },

  uploadLogo: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post("/api/v1/tenants/barbershop-logo", formData, true);
  },

  // Backend: PATCH /barber-name lee la clave "name".
  updateName: (name) => apiClient.patch("/api/v1/tenants/barber-name", { name }),

  // Backend: PATCH /{id}/plan lee la clave "planName".
  changeMembership: (id, planName) =>
    apiClient.patch(`/api/v1/tenants/${id}/plan`, { planName }),

  changeState: (id) => apiClient.patch(`/api/v1/tenants/${id}/state`),
};
