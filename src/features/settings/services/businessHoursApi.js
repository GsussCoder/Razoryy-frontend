import { apiClient } from "../../../lib/apiClient";

const BASE_PATH = "/api/v1/business-hour";

export function normalizeTime(time) {
  if (!time || typeof time !== "string") return "";
  const match = time.trim().match(/^(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : "";
}

export function timeToMinutes(time) {
  const normalized = normalizeTime(time);
  if (!normalized) return null;
  const [hours, minutes] = normalized.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

export const businessHoursApi = {
  getBusinessHours: async () => {
    const res = await apiClient.get(BASE_PATH);
    const payload = res?.data ?? res;
    return Array.isArray(payload?.businessHour) ? payload.businessHour : [];
  },

  updateBusinessHour: async ({ dayOfWeek, openTime, closeTime, isActive = true }) => {
    const res = await apiClient.patch(BASE_PATH, {
      dayOfWeek,
      openTime: normalizeTime(openTime), // Si el backend exige segundos: `${normalizeTime(openTime)}:00`
      closeTime: normalizeTime(closeTime),
      isActive: isActive,
    });
    const payload = res?.data ?? res;

    // PATCH devuelve directamente BusinessHourDto
    if (!payload || !payload.dayOfWeek) {
      throw new Error("Respuesta inesperada al actualizar el horario.");
    }

    return payload;
  },

  toggleBusinessHourActive: async (bhdId) => {
    await apiClient.patch(`${BASE_PATH}/${bhdId}/switch-active`);
  },
};