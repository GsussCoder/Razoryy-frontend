import { formatCurrency, PAYMENT_METHOD_OPTIONS } from "../../../lib/format";
export { formatCurrency, PAYMENT_METHOD_OPTIONS };

// Reexport para no romper imports existentes en este paso.
export {
  STATUS_FILTER_TABS,
  OPEN_STATUSES,
  getStatusMeta,
} from "./statusConfig";

export const PERIOD_OPTIONS = [
  { id: "ALL", label: "Todo el historial" },
  { id: "TODAY", label: "Hoy" },
  { id: "WEEK", label: "Últimos 7 días" },
  { id: "MONTH", label: "Este mes" },
];

const shortDateFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const fullDateFormatter = new Intl.DateTimeFormat("es-CO", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("es-CO", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatDate(iso, { full = false } = {}) {
  if (!iso) return "Sin fecha";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Fecha inválida";
  return full
    ? fullDateFormatter.format(date)
    : shortDateFormatter.format(date);
}

export function formatTimeRange(startsAt, endsAt) {
  if (!startsAt) return "--:--";
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) return "--:--";
  const startText = timeFormatter.format(start);
  if (!endsAt) return startText;
  const end = new Date(endsAt);
  if (Number.isNaN(end.getTime())) return startText;
  return `${startText} – ${timeFormatter.format(end)}`;
}

export function formatDuration(minutes) {
  const total = Number(minutes) || 0;
  if (total <= 0) return "0 min";
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const rem = total % 60;
  return rem > 0 ? `${hours} h ${rem} min` : `${hours} h`;
}

export function getAppointmentTotal(appointment) {
  return (appointment?.services || []).reduce(
    (sum, item) => sum + (Number(item?.priceAtBooking) || 0),
    0,
  );
}

export function getAppointmentDuration(appointment) {
  return (appointment?.services || []).reduce(
    (sum, item) => sum + (Number(item?.durationAtBooking) || 0),
    0,
  );
}

/** "Corte + Barba" a partir de appointment.services. */
export function getServicesLabel(appointment) {
  return (
    (appointment?.services || [])
      .map((s) => s?.name)
      .filter(Boolean)
      .join(", ") || "Sin servicios"
  );
}

export function matchesPeriod(iso, period) {
  if (period === "ALL") return true;
  if (!iso) return false;
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return false;
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  if (period === "TODAY") {
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);
    return target >= startOfToday && target < endOfToday;
  }
  if (period === "WEEK") {
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    return target >= sevenDaysAgo;
  }
  if (period === "MONTH") {
    return (
      target.getFullYear() === now.getFullYear() &&
      target.getMonth() === now.getMonth()
    );
  }
  return true;
}

export function enrichAppointmentRow(appointment) {
  const services = Array.isArray(appointment?.services)
    ? appointment.services
    : [];
  return {
    ...appointment,
    _statusKey: (appointment?.status || "").toUpperCase(),
    _customerFullName:
      `${appointment?.customerName || ""} ${appointment?.customerLastname || ""}`.trim() ||
      "Cliente sin nombre",
    _servicesText: services.map((s) => s?.name || "").join(", "),
    _total: getAppointmentTotal(appointment),
    _totalDuration: getAppointmentDuration(appointment),
  };
}

/**
 * Flujo del backend (AppointmentTransitions):
 * RESERVED → CONFIRMED → IN_PROCESS → FINISHED; CANCELLED solo desde RESERVED/CONFIRMED.
 * "complete" solo desde IN_PROCESS y solo ADMIN/CASHIER.
 * `role` es el rol en minúscula: admin | cashier | employee.
 */
export function getAvailableActions(status, role) {
  const key = (status || "").toUpperCase();
  const canComplete = role === "admin" || role === "cashier";
  const actions = [];
  if (key === "RESERVED") actions.push("confirm");
  if (key === "CONFIRMED") actions.push("start");
  if (key === "IN_PROCESS" && canComplete) actions.push("complete");
  if (key === "RESERVED" || key === "CONFIRMED") actions.push("cancel");
  return actions;
}

export const ACTION_META = {
  confirm: {
    label: "Confirmar",
    title: "¿Confirmar esta cita?",
    cta: "Sí, confirmar",
    tone: "sky",
    row: "text-sky-400 hover:bg-sky-500/10 hover:text-sky-300",
    outline: "border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20",
    solid: "bg-sky-600 hover:bg-sky-500 text-white",
  },
  start: {
    label: "Iniciar",
    title: "¿Iniciar la atención?",
    cta: "Iniciar atención",
    tone: "violet",
    row: "text-violet-400 hover:bg-violet-500/10 hover:text-violet-300",
    outline:
      "border-violet-500/30 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20",
    solid: "bg-violet-600 hover:bg-violet-500 text-white",
  },
  complete: {
    label: "Finalizar",
    title: "¿Finalizar y cobrar esta cita?",
    cta: "Cobrar y finalizar",
    tone: "emerald",
    row: "text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300",
    outline:
      "border-emerald-500/30 bg-emerald-600 text-white hover:bg-emerald-500",
    solid: "bg-emerald-600 hover:bg-emerald-500 text-white",
  },
  cancel: {
    label: "Cancelar",
    title: "¿Cancelar esta cita?",
    cta: "Sí, cancelar cita",
    tone: "rose",
    row: "text-rose-400 hover:bg-rose-500/10 hover:text-rose-300",
    outline:
      "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
    solid:
      "border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
  },
};
