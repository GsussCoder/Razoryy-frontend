import { apiClient } from "../../../../lib/apiClient";

function buildQuery(params = {}) {
  const query = Object.entries(params)
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    )
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    )
    .join("&");
  return query ? `?${query}` : "";
}

const normalizeBarberReport = (report) => ({
  ...report,
  barbers: (report?.barbers || []).map((employee) => ({
    ...employee,
    userName: employee.employeeName,
    completedServices: employee.paidItems,
  })),
});

const normalizeBoxReport = (report) => ({
  ...report,
  estimatedCash: report.expectedCash,
  actualCash: report.countedCash,
  cashDifference: report.variance,
  digitalPaymentsTotal: report.totalTransfer,
  totalExpenses: report.totalCashOut,
  totalTickets: report.paymentCount,
});

export const reportsApi = {
  getBoxReport: async (cashSessionId) =>
    normalizeBoxReport(
      await apiClient.get(`/api/v1/reports/box/${cashSessionId}`),
    ),
  getRevenueReport: (params = {}) =>
    apiClient.get(`/api/v1/reports/revenue${buildQuery(params)}`),
  getBalanceReport: (params = {}) =>
    apiClient.get(`/api/v1/reports/balance${buildQuery(params)}`),
  getExpensesByCategoryReport: (params = {}) =>
    apiClient.get(`/api/v1/reports/expenses-by-category${buildQuery(params)}`),
  getBarberPerformanceReport: async (params = {}) =>
    normalizeBarberReport(
      await apiClient.get(
        `/api/v1/reports/barber-performance${buildQuery(params)}`,
      ),
    ),
};
