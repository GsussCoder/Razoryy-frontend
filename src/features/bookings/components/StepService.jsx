import { useState } from "react";
import {
  Scissors,
  Clock,
  ChevronRight,
  Check,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  MapPin,
} from "lucide-react";

export function StepService({
  services = [],
  selectedServices = [],
  onChange,
  onNext,
  onBack,
  showBack = true,
  branch,
}) {
  const [showSummary, setShowSummary] = useState(false);

  const isSelected = (serviceId) =>
    selectedServices.some((service) => service.id === serviceId);

  const toggleService = (service) => {
    if (isSelected(service.id)) {
      onChange(selectedServices.filter((item) => item.id !== service.id));
    } else {
      onChange([...selectedServices, service]);
    }
  };

  const totalPrice = selectedServices.reduce(
    (total, service) => total + Number(service.price || 0),
    0,
  );

  const totalDuration = selectedServices.reduce(
    (total, service) => total + Number(service.duration || 0),
    0,
  );

  const formatPrice = (price) => Number(price || 0).toLocaleString("es-CO");

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
            <Scissors className="w-5 h-5 text-indigo-400" />
            Elige tus servicios
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Selecciona uno o varios servicios para tu cita.
          </p>
        </div>

        {branch && (
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium bg-indigo-500/10 border border-indigo-500/25 text-indigo-300">
            <MapPin className="w-3 h-3" />
            {branch.name}
          </span>
        )}
      </div>

      {/* Contador */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Catálogo disponible ({services.length})
        </span>
        <span className="text-xs font-semibold text-indigo-400 tabular-nums">
          {selectedServices.length}{" "}
          {selectedServices.length === 1 ? "seleccionado" : "seleccionados"}
        </span>
      </div>

      {/* Lista de servicios */}
      <div className="space-y-2.5">
        {services.map((service) => {
          const selected = isSelected(service.id);

          return (
            <button
              key={service.id}
              type="button"
              onClick={() => toggleService(service)}
              aria-pressed={selected}
              className={`group w-full flex items-center gap-3.5 p-3.5 sm:p-4 rounded-xl border transition-all duration-200 text-left cursor-pointer ${
                selected
                  ? "border-indigo-500/60 bg-indigo-500/10 shadow-lg shadow-indigo-500/10"
                  : "border-white/10 bg-white/3 hover:border-white/20 hover:bg-white/[0.07]"
              }`}
            >
              {/* Ícono */}
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                  selected
                    ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-300"
                    : "bg-slate-950/80 border-white/10 text-slate-400 group-hover:text-white"
                }`}
              >
                <Scissors className="w-4 h-4" />
              </div>

              {/* Detalle */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white text-sm truncate">
                  {service.name}
                </p>
                {service.description && (
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {service.description}
                  </p>
                )}
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-1 tabular-nums">
                  <Clock className="w-3 h-3 text-cyan-400 shrink-0" />
                  {service.duration} min aprox.
                </p>
              </div>

              {/* Precio */}
              <div className="text-right shrink-0">
                <p
                  className={`font-bold text-sm sm:text-base tabular-nums ${
                    selected ? "text-emerald-400" : "text-white"
                  }`}
                >
                  ${formatPrice(service.price)}
                </p>
              </div>

              {/* Check */}
              <div
                className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                  selected
                    ? "bg-indigo-600 border-indigo-500 text-white"
                    : "border-white/15 bg-slate-950/60 text-slate-500 group-hover:border-indigo-400/60 group-hover:text-indigo-300"
                }`}
              >
                {selected ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
              </div>
            </button>
          );
        })}

        {services.length === 0 && (
          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-8 text-center">
            <Scissors className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-400">
              No hay servicios disponibles por el momento.
            </p>
          </div>
        )}
      </div>

      {/* Resumen de selección */}
      {selectedServices.length > 0 && (
        <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/[0.07] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSummary((prev) => !prev)}
            className="w-full flex items-center justify-between gap-3 p-4 text-left cursor-pointer"
          >
            <div>
              <p className="text-sm font-semibold text-white">
                {selectedServices.length}{" "}
                {selectedServices.length === 1
                  ? "servicio seleccionado"
                  : "servicios seleccionados"}
              </p>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                Duración total: {totalDuration} min · Total:{" "}
                <span className="text-emerald-400 font-semibold">
                  ${formatPrice(totalPrice)}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-indigo-300 shrink-0">
              <span className="text-xs font-medium">
                {showSummary ? "Ocultar" : "Detalle"}
              </span>
              <ChevronRight
                className={`w-4 h-4 transition-transform duration-200 ${
                  showSummary ? "rotate-90" : ""
                }`}
              />
            </div>
          </button>

          {showSummary && (
            <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-2.5">
              {selectedServices.map((service) => (
                <div
                  key={service.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="text-slate-200 truncate">{service.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {service.duration} min
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-slate-200 font-medium tabular-nums">
                      ${formatPrice(service.price)}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleService(service)}
                      aria-label={`Quitar ${service.name}`}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Navegación */}
      <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-3 border-t border-white/10">
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={() => selectedServices.length > 0 && onNext()}
          disabled={selectedServices.length === 0}
          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
        >
          Continuar
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}