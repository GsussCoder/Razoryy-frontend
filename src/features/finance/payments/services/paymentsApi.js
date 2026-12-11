import { apiClient, buildQuery } from "../../../../lib/apiClient";

const BASE_URL = "/api/payments";

// PaymentResponse -> alias que usan las tablas existentes.
const normalizePayment = (item) => ({
  ...item,
  amount: Number(item.amount) || 0,
  userName: item.createdByName,
  paymentType: item.paymentMethod,
  payoutAmount: null, // el historial aún no expone el detalle PaymentItem.
});

const normalizeAttributionRow = (row) => ({
  ...row,
  serviceCount: Number(row.serviceCount) || 0,
  totalAmount: Number(row.totalAmount) || 0,
  // true cuando quien registró el cobro NO es el empleado al que se le atribuyó (atribución cruzada).
  isCrossAttributed: row.cashierId !== row.employeeId,
});

const mapList = async (promise) => {
  const list = await promise;
  return (Array.isArray(list) ? list : []).map(normalizePayment);
};

export const paymentsApi = {
  list: (userId) => mapList(apiClient.get(`${BASE_URL}${buildQuery({ userId })}`)),
  getMyServices: async () => {
    const rows = await apiClient.get(`${BASE_URL}/my-services`);
    return (Array.isArray(rows) ? rows : []).map((r) => ({
      ...r,
      amount: Number(r.amount) || 0,
      payoutRate: Number(r.payoutRate) || 0,
      payoutAmount: Number(r.payoutAmount) || 0,
    }));
  },
  getById: async (id) => {
    const data = await apiClient.get(`${BASE_URL}/${id}/detail`);
    return {
      ...data,
      amount: Number(data.amount) || 0,
      items: (data.items || []).map((item) => ({
        ...item,
        unitPrice: Number(item.unitPrice) || 0,
        subtotal: Number(item.subtotal) || 0,
        payoutRate: Number(item.payoutRate) || 0,
        payoutAmount: Number(item.payoutAmount) || 0,
      })),
    };
  },

  /**
   * POST /api/payments. items: [{ appointmentId | serviceOfferingId | productId, employeeId?, quantity? }]
   * (exactamente UN origen por ítem). employeeId solo aplica a servicios sueltos y solo lo respeta el backend
   * si quien cobra es ADMIN; para el resto se auto-atribuye al usuario actual.
   */
  create: ({ paymentMethod, items, branchId }) =>
    apiClient.post(BASE_URL, {
      paymentMethod,
      items,
      branchId: branchId || null,
    }),

  /** PATCH /api/payments/{id}/void — solo ADMIN, motivo obligatorio. */
  void: (id, reason) => apiClient.patch(`${BASE_URL}/${id}/void`, { reason }),

  /** GET /api/payments/report/attribution?branchId&from&to (solo ADMIN). Fechas YYYY-MM-DD. */
  getAttributionReport: async ({ branchId, from, to }) => {
    const rows = await apiClient.get(
      `${BASE_URL}/report/attribution${buildQuery({ branchId, from, to })}`,
    );
    return (Array.isArray(rows) ? rows : []).map(normalizeAttributionRow);
  },
};
