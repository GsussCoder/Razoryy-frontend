import { apiClient, buildQuery } from "../../../../lib/apiClient";

const BASE_URL = "/api/v1/boxes";

const num = (value) => (value === null || value === undefined ? null : Number(value));

// CashSessionResponse -> alias que usan las tablas y modales existentes.
// Mientras la caja está OPEN los totales del snapshot (totalCashIn, total, variance...) vienen null.
const normalizeBox = (box) => ({
  ...box,
  openingCash: num(box.openingCash) ?? 0,
  actualCash: num(box.countedCash),
  estimatedCash: num(box.expectedCash),
  variance: num(box.variance),
  digitalPaymentsTotal: num(box.totalTransfer),
  total: num(box.total),
});

// CashSessionLiveStatsResponse
const normalizeLiveStats = (stats) => ({
  ...stats,
  openingCash: Number(stats.openingCash) || 0,
  cashIn: Number(stats.cashIn) || 0,
  transfer: Number(stats.transfer) || 0,
  cashOut: Number(stats.cashOut) || 0,
  totalCollected: Number(stats.totalCollected) || 0,
  expectedCash: Number(stats.expectedCash) || 0,
  appointmentsReserved: Number(stats.appointmentsReserved) || 0,
  appointmentsFinished: Number(stats.appointmentsFinished) || 0,
  appointmentsCancelled: Number(stats.appointmentsCancelled) || 0,
});

export const boxesApi = {
  getAll: async () => {
    const list = await apiClient.get(BASE_URL);
    return (Array.isArray(list) ? list : []).map(normalizeBox);
  },

  /** POST /api/v1/boxes — cuerpo opcional: sin branchId usa la sucursal del usuario; sin openingCash, 0. */
  open: ({ branchId, openingCash } = {}) => {
    const body = {};
    if (branchId) body.branchId = branchId;
    if (openingCash !== undefined && openingCash !== null && openingCash !== "") body.openingCash = Number(openingCash);
    return apiClient.post(BASE_URL, Object.keys(body).length ? body : undefined).then(normalizeBox);
  },

  /** PATCH /api/v1/boxes/{id}?actualCash= — el efectivo contado viaja como query param, no en el body. */
  close: (id, countedCash) =>
    apiClient.patch(`${BASE_URL}/${id}${buildQuery({ actualCash: Number(countedCash) })}`).then(normalizeBox),

  /**
   * GET /api/v1/boxes/live-stats?branchId=
   * Devuelve null cuando no hay caja abierta en la sucursal (el backend responde 404 en ese caso).
   */
  liveStats: async (branchId) => {
    try {
      return normalizeLiveStats(await apiClient.get(`${BASE_URL}/live-stats${buildQuery({ branchId })}`));
    } catch (err) {
      if (err.status === 404) return null;
      throw err;
    }
  },
};
