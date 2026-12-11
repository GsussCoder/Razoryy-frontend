import { apiClient, buildQuery } from "../../../../lib/apiClient";

const BASE_URL = "/api/v1/payrolls";

const num = (value) => Number(value) || 0;

// PayrollResponse: totalEarned es el snapshot; totalPaid y balance los calcula el backend (nunca se guardan).
const normalizePayroll = (payroll) => ({
  ...payroll,
  totalEarned: num(payroll.totalEarned),
  totalPaid: num(payroll.totalPaid),
  balance: num(payroll.balance),
});

const asList = (list) => (Array.isArray(list) ? list.map(normalizePayroll) : []);

export const payrollApi = {
  /** GET /api/v1/payrolls (solo ADMIN). status opcional: PENDING | PAID. */
  list: async (status) => asList(await apiClient.get(`${BASE_URL}${buildQuery({ status })}`)),

  /** GET /api/v1/payrolls/me — las liquidaciones del usuario autenticado. */
  listMine: async () => asList(await apiClient.get(`${BASE_URL}/me`)),

  /** GET /api/v1/payrolls/preview — calcula sin guardar: { totalEarned, serviceCount }. Fechas YYYY-MM-DD. */
  preview: async ({ employeeId, from, to }) => {
    const result = await apiClient.get(`${BASE_URL}/preview${buildQuery({ employeeId, from, to })}`);
    return { ...result, totalEarned: num(result.totalEarned), serviceCount: num(result.serviceCount) };
  },

  /** POST /api/v1/payrolls — guarda la liquidación (foto de comisiones del periodo). */
  create: async ({ employeeId, periodStart, periodEnd }) =>
    normalizePayroll(await apiClient.post(BASE_URL, { employeeId, periodStart, periodEnd })),

  /** DELETE /api/v1/payrolls/{id} — solo si no tiene pagos. */
  remove: (id) => apiClient.delete(`${BASE_URL}/${id}`),
};
