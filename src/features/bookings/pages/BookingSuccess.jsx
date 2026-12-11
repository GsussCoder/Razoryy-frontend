import {
  CheckCircle2,
  Calendar,
  Scissors,
  User,
  MapPin,
  Plus,
  Building2,
} from "lucide-react";

export function BookingSuccess({
  barbershop,
  selectedBranch,
  selectedServices = [],
  selectedEmployee,
  totalPrice = 0,
  totalDuration = 0,
  selectedDate,
  selectedTime,
  customerData,
  onNewBooking,
}) {
  const currency = (value) =>
    Number(value || 0).toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });

  const rows = [
    {
      icon: Building2,
      label: "Negocio",
      value: barbershop?.tenantName || "—",
    },
    {
      icon: MapPin,
      label: "Sucursal",
      value: selectedBranch?.name || "—",
    },
    {
      icon: Scissors,
      label: selectedServices.length > 1 ? "Servicios" : "Servicio",
      value:
        selectedServices.map((s) => s.name).join(" · ") || "—",
    },
    {
      icon: User,
      label: "Especialista",
      value: selectedEmployee?.name || "—",
    },
    {
      icon: Calendar,
      label: "Cliente",
      value: `${customerData.name} ${customerData.lastname}`,
    },
  ];

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 overflow-hidden">
      {/* Glow ambiental */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-125 w-225 rounded-full bg-indigo-600/15 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-6 text-center">
        {/* Ícono de éxito */}
        <div className="relative mx-auto w-20 h-20">
          <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
          <div className="relative w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/10">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5">
            ¡Cita confirmada!
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Te esperamos el{" "}
            <span className="text-indigo-300 font-semibold capitalize">
              {selectedDate}
            </span>{" "}
            a las{" "}
            <span className="text-cyan-300 font-semibold tabular-nums">
              {selectedTime}
            </span>
          </p>
        </div>

        {/* Comprobante glassmorphism */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl overflow-hidden text-left shadow-xl">
          {rows.map((row, idx) => (
            <div
              key={row.label}
              className={`flex items-center gap-3.5 px-5 py-3.5 ${
                idx < rows.length - 1 ? "border-b border-white/10" : ""
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                <row.icon className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">{row.label}</p>
                <p className="text-sm font-semibold text-white truncate">
                  {row.value}
                </p>
              </div>
            </div>
          ))}

          {/* Footer de totales */}
          <div className="bg-slate-950/60 border-t border-white/10 px-5 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-500">Duración estimada</p>
              <p className="text-xs font-semibold text-slate-300 tabular-nums">
                {totalDuration} min
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-slate-500">Total estimado</p>
              <p className="text-base font-extrabold text-emerald-400 tabular-nums">
                {currency(totalPrice)}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onNewBooking}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/30 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Agendar otra cita
        </button>

        <p className="text-xs text-slate-500">
          Guarda esta pantalla como comprobante de tu reserva.
        </p>
      </div>
    </div>
  );
}