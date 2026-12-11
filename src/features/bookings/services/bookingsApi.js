import { apiClient } from "../../../lib/apiClient";

const BASE_URL = "/api/v1";

export const bookingsApi = {
  // Mantén tu endpoint público actual para obtener el negocio por slug
  getBarbershopBySlug: async (slug) => {
    const data = await apiClient.get(`${BASE_URL}/tenants/${slug}`);
    return data;
  },

  getAvailableSlots: async ({
    tenantId,
    branchId,
    userId,
    businessServiceId,
    date,
  }) => {
    const query = new URLSearchParams({
      branchId,
      userId,
      businessServiceId,
      date,
    });
    return apiClient.get(
      `${BASE_URL}/appointments/${tenantId}/available-slots?${query}`,
    );
  },

  createAppointment: async (tenantId, payload) => {
    const data = await apiClient.post(
      `${BASE_URL}/appointments/${tenantId}`,
      payload,
    );
    return data;
  },
};
