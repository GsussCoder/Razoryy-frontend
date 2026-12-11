import { apiClient, buildQuery } from "../../../../lib/apiClient";

// Reportes de gestión (solo ADMIN). Archivo aparte de reportsApi.js para no tocar los reportes ya existentes.
const BASE_URL = "/api/v1/reports";

const num = (value) => Number(value) || 0;

const normalizeBranchItem = (item) => ({
  ...item,
  revenue: num(item.revenue),
  paymentsCount: num(item.paymentsCount),
  commissions: num(item.commissions),
  operatingExpenses: num(item.operatingExpenses),
  payrollPaid: num(item.payrollPaid),
  profit: num(item.profit),
  marginPct: num(item.marginPct),
  averageTicket: num(item.averageTicket),
  previousRevenue: num(item.previousRevenue),
  previousProfit: num(item.previousProfit),
});

export const businessReportsApi = {
  /** A1. Resultado por sucursal: ventas − comisiones generadas − gastos operativos, con periodo anterior. */
  getBranchResults: async ({ startDate, endDate }) => {
    const data = await apiClient.get(`${BASE_URL}/branch-results${buildQuery({ startDate, endDate })}`);
    return { ...data, branches: (data.branches ?? []).map(normalizeBranchItem), totals: normalizeBranchItem(data.totals ?? {}) };
  },

  /** A2. Control de cajas: cierres del periodo y descuadres por cajero. branchId opcional. */
  getCashControl: async ({ startDate, endDate, branchId }) => {
    const data = await apiClient.get(`${BASE_URL}/cash-control${buildQuery({ startDate, endDate, branchId })}`);
    return {
      ...data,
      totalSurplus: num(data.totalSurplus),
      totalShortage: num(data.totalShortage),
      netVariance: num(data.netVariance),
      sessions: (data.sessions ?? []).map((s) => ({
        ...s,
        openingCash: num(s.openingCash),
        total: num(s.total),
        expectedCash: num(s.expectedCash),
        countedCash: num(s.countedCash),
        variance: num(s.variance),
      })),
      byCashier: (data.byCashier ?? []).map((c) => ({
        ...c,
        surplus: num(c.surplus),
        shortage: num(c.shortage),
        netVariance: num(c.netVariance),
      })),
    };
  },

  /** A3. Anulaciones: pagos VOIDED del periodo, quién los anuló y quién los había registrado. branchId opcional. */
  getVoidedPayments: async ({ startDate, endDate, branchId }) => {
    const data = await apiClient.get(`${BASE_URL}/voided-payments${buildQuery({ startDate, endDate, branchId })}`);
    const users = (list) => (list ?? []).map((u) => ({ ...u, total: num(u.total) }));
    return {
      ...data,
      voidedTotal: num(data.voidedTotal),
      voidRatePct: num(data.voidRatePct),
      payments: (data.payments ?? []).map((p) => ({ ...p, amount: num(p.amount) })),
      byVoidedBy: users(data.byVoidedBy),
      byRegisteredBy: users(data.byRegisteredBy),
    };
  },
};
