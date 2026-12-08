import { apiClient } from "../../../lib/apiClient";
import { formatDateKey, formatTime24 } from "../utils/dateHelpers";

const BASE_URL = "/api/v1/appointments";

const normalizeAppointment = (item) => {
  const start = item.startsAt ? new Date(item.startsAt) : null;
  const end = item.endsAt ? new Date(item.endsAt) : null;
  return {
    ...item,
    userName: item.employeeName,
    appointmentDate:
      start && !Number.isNaN(start.getTime()) ? formatDateKey(start) : "",
    appointmentTime: formatTime24(start),
    appointmentEndTime: formatTime24(end),
  };
};

const mapList = async (promise) => {
  const result = await promise;
  return (Array.isArray(result) ? result : []).map(normalizeAppointment);
};

const withPaymentType = (url, paymentType) =>
  paymentType ? `${url}?paymentType=${encodeURIComponent(paymentType)}` : url;

export const appointmentsApi = {
  getAll: () => mapList(apiClient.get(`${BASE_URL}`)),
  getMyAppointments: () => mapList(apiClient.get(`${BASE_URL}/me`)),
  getByStatus: (status) => mapList(apiClient.get(`${BASE_URL}/${status}`)),
  create: (tenantId, payload) =>
    apiClient.post(`${BASE_URL}/${tenantId}`, payload),
  confirm: (id) => apiClient.patch(`${BASE_URL}/${id}/confirm`),
  startProgress: (id) => apiClient.patch(`${BASE_URL}/${id}/in-progress`),
  complete: (id, paymentType) =>
    apiClient.patch(withPaymentType(`${BASE_URL}/${id}/complete`, paymentType)),
  cancel: (id, paymentType = "CASH") =>
    apiClient.patch(withPaymentType(`${BASE_URL}/${id}/cancel`, paymentType)),
  finish: async (id, currentStatus, paymentType) => {
    const status = String(currentStatus || "").toUpperCase();
    if (status === "RESERVED") await appointmentsApi.confirm(id);
    if (status === "RESERVED" || status === "CONFIRMED")
      await appointmentsApi.startProgress(id);
    if (status === "FINISHED" || status === "CANCELLED") {
      throw new Error("La cita ya está cerrada y no se puede cobrar.");
    }
    return appointmentsApi.complete(id, paymentType);
  },
};
