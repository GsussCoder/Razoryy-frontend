import {
  Loader2,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  User,
  Scissors,
  CheckCircle2,
} from "lucide-react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";

const inputClass =
  "w-full bg-slate-950/80 border border-white/10 text-white rounded-xl px-4 py-3 text-sm placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all";

const labelClass = "block text-xs font-medium text-slate-300 mb-1.5";

export function StepCustomerData({
  customerData,
  onChange,
  onSubmit,
  onBack,
  isSubmitting,
  summary,
}) {
  const currency = (value) =>
    Number(value || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight text-white">
          Confirma tus datos
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Revisa el resumen de tu cita y completa tu información de contacto.
        </p>
      </div>

      {/* Tarjeta resumen de la cita */}
      <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 sm:p-5 space-y-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
          Resumen de tu reserva
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Sucursal */}
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-[11px] text-slate-500">Sucursal</p>
              <p className="text-xs sm:text-sm font-semibold text-white truncate">
                {summary.branch?.name || "—"}
              </p>
            </div>
          </div>

          {/* Profesional */}
          <div className="flex items-start gap-2.5">
            <User className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-[11px] text-slate-500">Profesional</p>
              <p className="text-xs sm:text-sm font-semibold text-white truncate">
                {summary.employee?.name || "—"}
              </p>
            </div>
          </div>

          {/* Fecha */}
          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] text-slate-500">Fecha</p>
              <p className="text-xs sm:text-sm font-semibold text-white capitalize">
                {summary.date || "—"}
              </p>
            </div>
          </div>

          {/* Hora */}
          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] text-slate-500">Hora</p>
              <p className="text-xs sm:text-sm font-semibold text-white tabular-nums">
                {summary.time || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Lista de servicios */}
        <div className="border-t border-white/10 pt-3 flex items-start gap-2.5">
          <Scissors className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-slate-500 mb-1.5">Servicios</p>
            <div className="space-y-1.5">
              {summary.services?.map((service) => (
                <div
                  key={service.id}
                  className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <span className="text-slate-200 truncate">{service.name}</span>
                  <span className="text-slate-400 tabular-nums shrink-0">
                    {currency(service.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Totales */}
        <div className="border-t border-white/10 pt-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-500">Duración total</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-200 tabular-nums">
              {summary.totalDuration || 0} minutos
            </p>
          </div>

          <div className="text-right">
            <p className="text-[11px] text-slate-500">Total a pagar</p>
            <p className="text-lg font-extrabold text-emerald-400 tabular-nums">
              {currency(summary.totalPrice)}
            </p>
          </div>
        </div>
      </div>

      {/* Formulario del cliente */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className={labelClass}>Nombre *</label>
          <input
            type="text"
            required
            maxLength={100}
            placeholder="Ej. Carlos"
            value={customerData.name}
            onChange={(e) => onChange("name", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Apellido *</label>
          <input
            type="text"
            required
            maxLength={100}
            placeholder="Ej. Mendoza"
            value={customerData.lastname}
            onChange={(e) => onChange("lastname", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="phone-input-dark">
          <label className={labelClass}>Teléfono / WhatsApp *</label>
          <PhoneInput
            international
            defaultCountry="CO"
            countries={["CO", "MX", "PE", "ES", "EC", "CL", "AR"]}
            placeholder="300 123 4567"
            value={customerData.phone}
            onChange={(value) => onChange("phone", value || "")}
            className={inputClass}
            numberInputProps={{
              required: true,
              className:
                "scheme-dark w-full bg-transparent focus:outline-none text-white ms-2 text-sm h-full",
            }}
          />
        </div>

        <div>
          <label className={labelClass}>Correo electrónico *</label>
          <input
            type="email"
            required
            maxLength={150}
            placeholder="tu@correo.com"
            value={customerData.email}
            onChange={(e) => onChange("email", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>
          Notas para el especialista{" "}
          <span className="text-slate-500 font-normal">(opcional)</span>
        </label>
        <input
          type="text"
          maxLength={250}
          placeholder="Ej. Corte degradado bajo, alergia a algún producto..."
          value={customerData.reason}
          onChange={(e) => onChange("reason", e.target.value)}
          className={inputClass}
        />
      </div>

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
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/30 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Confirmando cita...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Confirmar reserva
            </>
          )}
        </button>
      </div>
    </form>
  );
}