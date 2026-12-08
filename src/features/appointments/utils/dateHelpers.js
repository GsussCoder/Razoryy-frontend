/** "YYYY-MM-DD" en hora local (no UTC, para no correr el día). */
export function formatDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** "HH:mm" (24h) desde un objeto Date. */
export function formatTime24(dateObj) {
  if (!dateObj || Number.isNaN(dateObj.getTime())) return "";
  const h = String(dateObj.getHours()).padStart(2, "0");
  const m = String(dateObj.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

const time12Fmt = new Intl.DateTimeFormat("es-CO", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** "2:30 p. m." desde "14:30" o "14:30:00". */
export function formatTime12(timeStr) {
  if (!timeStr) return "—";
  const [h = "0", m = "0"] = String(timeStr).split(":");
  const d = new Date();
  d.setHours(Number(h), Number(m), 0, 0);
  return time12Fmt.format(d);
}

/** true si dateStr + timeStr ya pasó. */
export function isPast(dateStr, timeStr, now = new Date()) {
  if (!dateStr || !timeStr) return false;
  return new Date(`${dateStr}T${timeStr}`) < now;
}

/** Lunes→domingo de la semana que contiene `baseDate`. */
export function getWeekDays(baseDate) {
  const start = new Date(baseDate);
  const day = start.getDay();
  const diff = start.getDate() - day + (day === 0 ? -6 : 1);
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}
