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

const normalizeExpense = (item) => ({
  ...item,
  userName: item.createdByName,
  paymentType: item.paymentMethod,
  boxDate: item.cashSessionOpenedAt || null,
});

export const expensesApi = {
  getAll: async (params = {}) => {
    const response = await apiClient.get(
      `/api/v1/expenses${buildQuery(params)}`,
    );
    return {
      ...response,
      expenses: (response.expenses || response.content || []).map(
        normalizeExpense,
      ),
    };
  },
  create: (data) =>
    apiClient.post("/api/v1/expenses", {
      branchId: data.branchId,
      cashSessionId: data.cashSessionId || null,
      payrollId: data.payrollId || null,
      expenseType: data.expenseType,
      paymentMethod: data.paymentType,
      amount: data.amount,
      description: data.description,
    }),
};
