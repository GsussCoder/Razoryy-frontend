import { HOURS, getStatusMeta } from "../../utils/statusConfig.js";
import { formatDateKey, formatTime12, isPast } from "../../utils/dateHelpers.js";

export default function CalendarGrid({
  weekDays,
  appointments,
  isLoading,
  onSelectAppointment,
  primaryColor = "#4f46e5",
}) {
  const todayKey = formatDateKey(new Date());
  const now = new Date();
  const nowKey = formatDateKey(now);
  const nowHour = `${String(now.getHours()).padStart(2, "0")}:00`;

  return (
    <div id="calendar-grid" className="hidden overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 md:block">
      {/* Header de días */}
      <div className="grid grid-cols-8 border-b border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-center border-r border-slate-800/60 p-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Hora
        </div>
        {weekDays.map((day, idx) => {
          const isToday = formatDateKey(day) === todayKey;
          return (
            <div
              key={idx}
              className="relative border-r border-slate-800/40 p-3 text-center last:border-r-0"
              style={
                isToday
                  ? {
                      backgroundColor: `color-mix(in srgb, ${primaryColor} 10%, transparent)`,
                    }
                  : undefined
              }
            >
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                {day.toLocaleDateString("es-ES", { weekday: "short" })}
              </p>
              <p
                className={`mt-0.5 text-lg font-bold tabular-nums ${
                  isToday ? "text-white" : "text-slate-200"
                }`}
              >
                {day.getDate()}
              </p>
              {isToday && (
                <span
                  className="absolute inset-x-0 bottom-0 h-0.5"
                  style={{ backgroundColor: primaryColor }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Cuerpo */}
      <div className="max-h-[calc(100vh-320px)] overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center p-16 text-sm text-slate-500">
            <span className="animate-pulse">Cargando citas…</span>
          </div>
        ) : (
          HOURS.map((hour) => {
            const hourPrefix = hour.substring(0, 3);
            const isCurrentHour = hour === nowHour && weekDays.some((d) => formatDateKey(d) === nowKey);
            return (
              <div
                key={hour}
                className="grid min-h-16 grid-cols-8 border-b border-slate-800/40 last:border-b-0"
              >
                {/* Hora */}
                <div className="sticky left-0 flex items-start justify-center border-r border-slate-800/40 bg-slate-950/30 px-2 py-2 font-mono text-[11px] font-semibold text-slate-500">
                  {formatTime12(hour)}
                </div>

                {/* Días */}
                {weekDays.map((day, idx) => {
                  const dateStr = formatDateKey(day);
                  const dayAppointments = appointments
                    .filter(
                      (app) =>
                        app.appointmentDate === dateStr &&
                        app.appointmentTime?.startsWith(hourPrefix),
                    )
                    .sort((a, b) => a.appointmentTime?.localeCompare(b.appointmentTime));
                  const isTodayCol = dateStr === nowKey;
                  return (
                    <div
                      key={idx}
                      className={`relative flex flex-col gap-1.5 border-r border-slate-800/30 p-1.5 transition-colors last:border-r-0 ${
                        isTodayCol ? "bg-slate-900/40" : "hover:bg-slate-800/20"
                      }`}
                    >
                      {isCurrentHour && isTodayCol && (
                        <span
                          className="pointer-events-none absolute inset-x-1 top-0 z-10 h-px"
                          style={{
                            backgroundImage: `repeating-linear-gradient(to right, ${primaryColor} 0 4px, transparent 4px 8px)`,
                          }}
                        />
                      )}
                      {dayAppointments.map((app) => {
                        const past = isPast(app.appointmentDate, app.appointmentTime);
                        const meta = getStatusMeta(app.status);
                        return (
                          <button
                            key={app.id}
                            onClick={() => onSelectAppointment(app)}
                            className={`group relative w-full overflow-hidden rounded-lg border border-slate-800/80 bg-slate-950/60 py-2 pl-3 pr-2 text-left transition-all duration-150 ${
                              meta.accent
                            } border-l-[3px] ${
                              past
                                ? "opacity-55 grayscale-[0.3]"
                                : "hover:-translate-y-px hover:border-slate-700 hover:shadow-lg hover:shadow-black/20"
                            }`}
                          >
                            <div className="mb-0.5 flex items-center justify-between gap-1">
                              <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-200 tabular-nums">
                                {formatTime12(app.appointmentTime)}
                              </span>
                              <span className="truncate text-[10px] font-medium text-slate-500">
                                {app.userName}
                              </span>
                            </div>
                            <p className="truncate text-xs font-semibold text-white">
                              {app.customerName} {app.customerLastname}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-slate-400">
                              {(app.services || [])
                                .map((s) => s?.name)
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}