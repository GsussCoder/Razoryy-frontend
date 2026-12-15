import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useBranding } from "../../../contexts/BrandingContext";
import { useBusinessHours } from "../hooks/useBusinessHours";

const timeInputClass =
  "w-full min-w-0 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none transition-colors [color-scheme:dark] focus:border-slate-500 focus:bg-slate-950 focus:ring-2 focus:ring-slate-500/20 disabled:cursor-not-allowed disabled:opacity-50";

function BusinessHoursSkeleton() {
  return (
    <div id="business-hours-content" className="space-y-3">
      {Array.from({ length: 7 }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="h-6 w-11 animate-pulse rounded-full bg-slate-800" />
            <div className="space-y-1.5">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-800" />
              <div className="h-3 w-16 animate-pulse rounded bg-slate-800/60" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-800" />
            <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BusinessHoursTab() {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const {
    days,
    loading,
    loadError,
    busyByDay,
    errorByDay,
    successByDay,
    refetch,
    handleTimeChange,
    handleToggleDay,
    handleSaveDay,
    handleDiscard,
  } = useBusinessHours();

  const activeCount = days.filter((d) => d.id && d.isActive).length;
  const configuredCount = days.filter((d) => Boolean(d.id)).length;

  return (
    <div className="space-y-6">
      {/* Encabezado de sección */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
              style={{
                color: primaryColor,
                backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
                borderColor: `color-mix(in srgb, ${primaryColor} 28%, transparent)`,
              }}
            >
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                Horarios de atención
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Define una franja horaria continua por día (formato 24h) para tu
                negocio.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!loading && !loadError && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1 text-xs font-medium text-slate-300">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: primaryColor }}
                />
                {activeCount} activos · {configuredCount}/7 configurados
              </span>
            )}

            <button
              type="button"
              onClick={refetch}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Actualizar
            </button>
          </div>
        </div>
      </div>

      {/* Carga inicial */}
      {loading ? (
        <BusinessHoursSkeleton />
      ) : loadError ? (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-rose-200">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <p className="font-medium text-rose-100">
                  No se pudieron cargar los horarios
                </p>
                <p className="mt-0.5 text-xs text-rose-300/90">{loadError}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={refetch}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-500/30"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reintentar
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {days.map((day) => {
            const busyAction = busyByDay[day.dayOfWeek];
            const isBusy = Boolean(busyAction);
            const rowError = errorByDay[day.dayOfWeek];
            const rowSuccess = successByDay[day.dayOfWeek];

            const isConfigured = Boolean(day.id);
            const isSwitchOn = isConfigured ? day.isActive : day.isConfiguring;

            const hasChanges = isConfigured
              ? day.openTime !== day.savedOpenTime ||
                day.closeTime !== day.savedCloseTime
              : Boolean(day.openTime || day.closeTime || day.isConfiguring);

            const statusBadge = !isConfigured
              ? day.isConfiguring
                ? {
                    text: "Pendiente por guardar",
                    className:
                      "border-amber-500/30 bg-amber-500/10 text-amber-300",
                  }
                : {
                    text: "Sin configurar",
                    className:
                      "border-slate-700/80 bg-slate-800/70 text-slate-400",
                  }
              : day.isActive
                ? {
                    text: "Activo",
                    className:
                      "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
                  }
                : {
                    text: "Inactivo",
                    className:
                      "border-slate-700/80 bg-slate-800/70 text-slate-400",
                  };

            return (
              <div
                key={day.dayOfWeek}
                className={`rounded-2xl border p-4 transition-colors ${
                  rowError
                    ? "border-rose-500/40 bg-slate-900/80"
                    : isSwitchOn
                      ? "border-slate-700/80 bg-slate-900/80"
                      : "border-slate-800/90 bg-slate-900/45"
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Switch + Nombre del día + Estado */}
                  <div className="flex items-center gap-3.5 lg:min-w-52.5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isSwitchOn}
                      aria-label={`Activar o desactivar ${day.label}`}
                      disabled={isBusy}
                      onClick={() => handleToggleDay(day.dayOfWeek)}
                      style={
                        isSwitchOn
                          ? { backgroundColor: primaryColor }
                          : undefined
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        isSwitchOn
                          ? "border-transparent"
                          : "border-slate-700 bg-slate-800"
                      }`}
                    >
                      <span
                        className={`inline-flex h-4.5 w-4.5 transform items-center justify-center rounded-full bg-white shadow-sm transition-transform ${
                          isSwitchOn ? "translate-x-5.5" : "translate-x-0.5"
                        }`}
                      >
                        {busyAction === "toggling" && (
                          <Loader2 className="h-3 w-3 animate-spin text-slate-900" />
                        )}
                      </span>
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            isSwitchOn ? "text-white" : "text-slate-300"
                          }`}
                        >
                          {day.label}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusBadge.className}`}
                        >
                          {statusBadge.text}
                        </span>
                      </div>

                      {isConfigured && !day.isActive && (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Se reactivará con {day.savedOpenTime} –{" "}
                          {day.savedCloseTime}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Controles de hora + Acciones */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end lg:flex-1 lg:justify-end">
                    <div
                      className={`grid flex-1 grid-cols-2 gap-3 sm:max-w-xs ${
                        !isSwitchOn && isConfigured ? "opacity-70" : ""
                      }`}
                    >
                      <div>
                        <label
                          htmlFor={`open-${day.dayOfWeek}`}
                          className="mb-1 block text-[11px] font-medium text-slate-400"
                        >
                          Apertura
                        </label>
                        <input
                          id={`open-${day.dayOfWeek}`}
                          type="time"
                          value={day.openTime}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleTimeChange(
                              day.dayOfWeek,
                              "openTime",
                              e.target.value,
                            )
                          }
                          className={timeInputClass}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`close-${day.dayOfWeek}`}
                          className="mb-1 block text-[11px] font-medium text-slate-400"
                        >
                          Cierre
                        </label>
                        <input
                          id={`close-${day.dayOfWeek}`}
                          type="time"
                          value={day.closeTime}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleTimeChange(
                              day.dayOfWeek,
                              "closeTime",
                              e.target.value,
                            )
                          }
                          className={timeInputClass}
                        />
                      </div>
                    </div>

                    {/* Botones por fila */}
                    <div
                      className={`items-center gap-2 sm:flex sm:min-w-37 sm:justify-end ${
                        hasChanges ? "flex" : "hidden"
                      }`}
                    >
                      {hasChanges && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDiscard(day.dayOfWeek)}
                            disabled={isBusy}
                            title="Descartar cambios"
                            className="inline-flex h-9.5 w-9.5 cursor-pointer items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSaveDay(day.dayOfWeek)}
                            disabled={isBusy}
                            style={{
                              backgroundColor: primaryColor,
                              boxShadow: `0 8px 20px -6px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
                            }}
                            className="inline-flex h-9.5 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                          >
                            {busyAction === "saving" ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Guardando
                              </>
                            ) : (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                {isConfigured ? "Guardar" : "Activar"}
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Feedback por fila */}
                {rowError && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{rowError}</span>
                  </div>
                )}

                {rowSuccess && !rowError && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{rowSuccess}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}