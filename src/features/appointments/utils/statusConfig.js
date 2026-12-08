// Una sola fuente de verdad por estado de cita.
// - label:  texto visible
// - badge:  clases para el badge de tabla (AppointmentStatusBadge)
// - dot:    color del punto del badge
// - cell:   clases para la tarjeta del calendario (CalendarGrid / CalendarMobileView)
// - open:   true si aún no se cobró ni canceló (cuenta como "por cobrar")
export const APPOINTMENT_STATUS = {
  RESERVED: {
    label: "Reservada",
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
    cell: "bg-indigo-500/10 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/20",
    accent: "border-l-amber-400",
    open: true,
  },
  CONFIRMED: {
    label: "Confirmada",
    badge: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    dot: "bg-sky-400",
    cell: "bg-blue-500/10 border-blue-500/40 text-blue-300 hover:bg-blue-500/20",
    accent: "border-l-sky-400",
    open: true,
  },
  IN_PROCESS: {
    label: "En proceso",
    badge: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    dot: "bg-violet-400",
    cell: "bg-amber-500/10 border-amber-500/40 text-amber-300 hover:bg-amber-500/20",
    accent: "border-l-violet-400",
    open: true,
  },
  FINISHED: {
    label: "Finalizada",
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
    cell: "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20",
    accent: "border-l-emerald-400",
    open: false,
  },
  CANCELLED: {
    label: "Cancelada",
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    dot: "bg-rose-400",
    cell: "bg-rose-500/10 border-rose-500/40 text-rose-400 line-through opacity-60 hover:bg-rose-500/20",
    accent: "border-l-rose-400",
    open: false,
  },
};

const FALLBACK_STATUS = {
  label: "Desconocido",
  badge: "border-slate-700 bg-slate-800 text-slate-300",
  dot: "bg-slate-400",
  cell: "border-slate-700 bg-slate-800/60 text-slate-300",
  accent: "border-l-slate-400",
  open: false,
};

export const getStatusMeta = (status) =>
  APPOINTMENT_STATUS[(status || "").toUpperCase()] ?? FALLBACK_STATUS;

export const STATUS_FILTER_TABS = [
  { id: "ALL", label: "Todas" },
  ...Object.entries(APPOINTMENT_STATUS).map(([id, m]) => ({
    id,
    label: m.label,
  })),
];

export const OPEN_STATUSES = Object.entries(APPOINTMENT_STATUS)
  .filter(([, m]) => m.open)
  .map(([id]) => id);

export const HOURS = Array.from({ length: 13 }, (_, index) => {
  const hour = index + 8;
  return `${hour < 10 ? "0" : ""}${hour}:00`;
});

// Compatibilidad temporal: si algo viejo importa estos nombres, siguen funcionando.
// Cuando ya no se importen, bórralos.
export const STATUS_LABELS = Object.fromEntries(
  Object.entries(APPOINTMENT_STATUS).map(([id, m]) => [id, m.label]),
);
export const STATUS_CLASSES = Object.fromEntries(
  Object.entries(APPOINTMENT_STATUS).map(([id, m]) => [id, m.cell]),
);
