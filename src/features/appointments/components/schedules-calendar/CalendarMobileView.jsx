import { useMemo, useState } from "react";
import { getStatusMeta } from "../../utils/statusConfig";
import { formatDateKey, formatTime12, isPast } from "../../utils/dateHelpers";

const MORNING_END = 12;
const AFTERNOON_END = 19;

function groupByMoment(appointments) {
  const groups = [
    { key: "morning", label: "Mañana", items: [] },
    { key: "afternoon", label: "Tarde", items: [] },
    { key: "evening", label: "Noche", items: [] },
  ];
  appointments.forEach((app) => {
    const hour = Number((app.appointmentTime || "00:00").slice(0, 2));
    if (hour < MORNING_END) groups[0].items.push(app);
    else if (hour < AFTERNOON_END) groups[1].items.push(app);
    else groups[2].items.push(app);
  });
  return groups.filter((g) => g.items.length > 0);
}

export default function CalendarMobileView({
  weekDays,
  appointments,
  isLoading,
  onSelectAppointment,
  primaryColor = "#4f46e5",
}) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const selectedDate = weekDays[selectedDayIndex] || new Date();
  const dateStr = formatDateKey(selectedDate);
  const todayKey = formatDateKey(new Date());

  const dayAppointments = useMemo(
    () =>
      appointments
        .filter((app) => app.appointmentDate === dateStr)
        .sort((a, b) => a.appointmentTime?.localeCompare(b.appointmentTime)),
    [appointments, dateStr],
  );

  const groups = useMemo(
    () => groupByMoment(dayAppointments),
    [dayAppointments],
  );

  return (
    <div id="calendar-mobile-view" className="space-y-3 md:hidden">
      {/* Selector de días */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {weekDays.map((day, idx) => {
          const isSelected = idx === selectedDayIndex;
          const isToday = formatDateKey(day) === todayKey;
          return (
            <button
              key={idx}
              onClick={() => setSelectedDayIndex(idx)}
              style={
                isSelected
                  ? { backgroundColor: primaryColor, borderColor: primaryColor }
                  : undefined
              }
              className={`relative flex h-16 w-12 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl border transition-all active:scale-95 ${
                isSelected
                  ? "font-bold text-white shadow-md shadow-black/20"
                  : isToday
                    ? "border-slate-700 bg-slate-800 text-white"
                    : "border-slate-800 bg-slate-900/70 text-slate-400"
              }`}
            >
              <span className="text-[9px] font-bold uppercase tracking-wider">
                {day.toLocaleDateString("es-ES", { weekday: "short" })}
              </span>
              <span className="text-base font-extrabold tabular-nums">
                {day.getDate()}
              </span>
              {isToday && !isSelected && (
                <span
                  className="absolute bottom-1 h-1 w-1 rounded-full"
                  style={{ backgroundColor: primaryColor }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Lista del día */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
        <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
          <h3 className="text-xs font-semibold text-slate-300">
            {selectedDate.toLocaleDateString("es-ES", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </h3>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-slate-400">
            {dayAppointments.length}
          </span>
        </div>

        <div className="max-h-[calc(100vh-300px)] space-y-4 overflow-y-auto pr-0.5">
          {isLoading ? (
            <p className="animate-pulse py-8 text-center text-xs text-slate-500">
              Cargando citas…
            </p>
          ) : dayAppointments.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-xs text-slate-500">No hay citas agendadas.</p>
              <p className="mt-1 text-[11px] text-slate-600">
                Disfruta el día libre.
              </p>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.key}>
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    {group.label}
                  </span>
                  <span className="h-px flex-1 bg-slate-800" />
                  <span className="text-[10px] font-semibold tabular-nums text-slate-600">
                    {group.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {group.items.map((app) => {
                    const past = isPast(
                      app.appointmentDate,
                      app.appointmentTime,
                    );
                    const meta = getStatusMeta(app.status);
                    return (
                      <button
                        key={app.id}
                        onClick={() => onSelectAppointment(app)}
                        className={`relative w-full overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/60 py-2.5 pl-3 pr-3 text-left transition-all active:scale-[0.98] ${
                          meta.accent
                        } border-l-[3px] ${past ? "opacity-55 grayscale-[0.3]" : ""}`}
                      >
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-200 tabular-nums">
                            {formatTime12(app.appointmentTime)}
                          </span>
                          <span className="rounded border border-slate-700 bg-slate-900/80 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            {meta.label}
                          </span>
                        </div>
                        <p className="truncate text-sm font-semibold text-white">
                          {app.customerName} {app.customerLastname}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-400">
                          <span className="truncate font-medium">
                            {(app.services || [])
                              .map((s) => s?.name)
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                          <span className="shrink-0 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                            {app.userName}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
