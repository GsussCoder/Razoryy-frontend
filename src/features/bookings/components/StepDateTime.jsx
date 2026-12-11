import {
  Calendar,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Clock,
} from "lucide-react";

export function StepDateTime({
  selectedDate,
  selectedTime,
  availableSlots = [],
  isLoadingSlots,
  totalDuration = 0,
  onDateChange,
  onTimeSelect,
  onNext,
  onBack,
}) {
  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const timeFmt = (timeStr) => {
    if (!timeStr) return "—";
    const [hours, minutes] = timeStr.split(":");
    const timeObj = new Date();
    timeObj.setHours(Number(hours), Number(minutes), 0, 0);

    return new Intl.DateTimeFormat("es-CO", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(timeObj);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-indigo-400" />
          Fecha y hora
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Elige el día y la hora que mejor te convenga
          {totalDuration > 0 ? ` (${totalDuration} min estimados)` : ""}.
        </p>
      </div>

      {/* Selector de fecha */}
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-2">
          Selecciona el día
        </label>
        <input
          type="date"
          min={minDate}
          value={selectedDate}
          onChange={(e) => onDateChange(e.target.value)}
          className="scheme-dark w-full bg-slate-950/80 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all"
        />
      </div>

      {/* Horarios disponibles */}
      {selectedDate && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-medium text-slate-300">
              Horarios disponibles
            </label>
            {!isLoadingSlots && availableSlots.length > 0 && (
              <span className="text-xs text-cyan-400 font-medium tabular-nums">
                {availableSlots.length} espacios libres
              </span>
            )}
          </div>

          {isLoadingSlots ? (
            <div className="flex items-center justify-center gap-2.5 text-xs text-slate-400 py-10 rounded-xl border border-white/10 bg-slate-950/50">
              <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
              Consultando disponibilidad...
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="flex items-start gap-2.5 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                No hay horarios disponibles para esta fecha y combinación de servicios. Prueba seleccionando otro día.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {availableSlots.map((time) => {
                const isSelected = selectedTime === time;

                return (
                  <button
                    key={time}
                    type="button"
                    onClick={() => onTimeSelect(time)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold tabular-nums border transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-500/30"
                        : "bg-slate-950/80 border-white/10 text-slate-300 hover:border-indigo-500/50 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Clock
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? "text-white" : "text-indigo-400"
                      }`}
                    />
                    {timeFmt(time)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Navegación */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>

        <button
          type="button"
          onClick={() => selectedTime && onNext()}
          disabled={!selectedTime}
          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
        >
          Continuar
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}