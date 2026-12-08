/**
 * Utilidades de formato compartidas (moneda COP, fechas y etiquetas en español).
 * Cualquier pantalla que muestre dinero o fechas debe usar estas funciones
 * en lugar de `toLocaleString` suelto, para que todo el sistema se vea igual.
 */

const currencyFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function formatCurrency(value) {
  const number = Number(value);
  return currencyFormatter.format(Number.isFinite(number) ? number : 0);
}

export const PAYMENT_METHOD_LABELS = {
  CASH: "Efectivo",
  TRANSFER: "Transferencia",
};

export const PAYMENT_METHOD_OPTIONS = [
  { id: "CASH", label: "Efectivo" },
  { id: "TRANSFER", label: "Transferencia" },
];

export const PAYMENT_STATUS_LABELS = {
  COMPLETED: "Completado",
  VOIDED: "Anulado",
};

export function formatDateTime(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatClock(date) {
  if (!date) return "—";
  return new Date(date).toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/** YYYY-MM-DD según el calendario LOCAL del navegador (no UTC, a diferencia de toISOString). */
export function toLocalDateKey(date = new Date()) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function isSameLocalDay(iso, reference = new Date()) {
  if (!iso) return false;
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return false;
  return toLocalDateKey(target) === toLocalDateKey(reference);
}

/** Convierte lo que escribe el usuario en un número >= 0 o NaN si está vacío/inválido. */
export function parseMoneyInput(raw) {
  if (raw === "" || raw === null || raw === undefined) return NaN;
  const value = Number(raw);
  return Number.isFinite(value) ? value : NaN;
}

/** Fecha pura "YYYY-MM-DD" (LocalDate del backend) -> "DD/MM/YYYY" sin pasar por Date, para no desplazar el día por zona horaria. */
export function formatDateOnly(value) {
  if (!value || typeof value !== "string") return "—";
  const [year, month, day] = value.slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : "—";
}

export function formatPeriod(start, end) {
  return start === end ? formatDateOnly(start) : `${formatDateOnly(start)} – ${formatDateOnly(end)}`;
}

/** Suma `days` a una fecha "YYYY-MM-DD" y devuelve "YYYY-MM-DD" (calendario local, sin saltos por UTC). */
export function addDaysToDateKey(dateKey, days) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return toLocalDateKey(new Date(y, m - 1, d + days, 12));
}
