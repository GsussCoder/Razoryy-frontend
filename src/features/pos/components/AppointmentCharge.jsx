import { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Clock, Loader2, RefreshCw, User } from "lucide-react";
import { formatCurrency, isSameLocalDay } from "../../../lib/format";
import { useAppointments } from "../../appointments/hooks/useAppointments";
import { AppointmentStatusBadge } from "../../appointments/components/appointments/AppointmentStatusBadge";
import { enrichAppointmentRow, formatDuration, formatTimeRange } from "../../appointments/utils/appointmentFormatters";
import PaymentMethodSelector from "./PaymentMethodSelector";
import ChargeConfirmModal from "../modals/ChargeConfirmModal";
import { useBranding } from "../../../contexts/BrandingContext";

export default function AppointmentCharge({ branchId, onCharged }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { data, isLoading, refetch, runAction } = useAppointments({ role: "ADMIN" });
  
  const [selectedId, setSelectedId] = useState(null);
  const [method, setMethod] = useState("CASH");
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOtherDays, setShowOtherDays] = useState(false);

  const appointments = useMemo(
    () =>
      data
        .filter((a) => a.branchId === branchId && (a.status || "").toUpperCase() === "IN_PROCESS")
        .filter((a) => showOtherDays || isSameLocalDay(a.startsAt))
        .map(enrichAppointmentRow)
        .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)),
    [data, branchId, showOtherDays],
  );

  const selected = appointments.find((a) => a.id === selectedId) ?? null;
  const confirmItems = selected
    ? selected.services.map((s) => ({ key: s.serviceOfferingId, name: s.name, unitPrice: Number(s.priceAtBooking) || 0, quantity: 1 }))
    : [];

  const handleConfirm = async () => {
    if (!selected) return;
    setIsSubmitting(true);
    try {
      await runAction("complete", selected.id, method);
      setShowConfirm(false);
      setSelectedId(null);
      onCharged?.();
    } catch {
      setShowConfirm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section id="pos-appointment-list" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-400">
            <input type="checkbox" checked={showOtherDays} onChange={(e) => setShowOtherDays(e.target.checked)} className="accent-indigo-500 rounded border-slate-700" />
            Incluir citas en proceso de otros días
          </label>
          <button
            type="button"
            onClick={refetch}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
        </div>
        
        {isLoading && appointments.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" /> Cargando citas…
          </div>
        ) : appointments.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-500">
            No hay citas en proceso para cobrar {showOtherDays ? "en esta sucursal" : "hoy en esta sucursal"}.
          </p>
        ) : (
          <ul className="space-y-2">
            {appointments.map((appointment) => {
              const active = appointment.id === selectedId;
              return (
                <li key={appointment.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(appointment.id)}
                    aria-pressed={active}
                    style={active ? { borderColor: primaryColor, backgroundColor: `color-mix(in srgb, ${primaryColor} 10%, transparent)` } : undefined}
                    className={`flex w-full cursor-pointer flex-col gap-2 rounded-xl border p-4 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
                      active ? "" : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="flex items-center gap-2 text-sm font-semibold text-white">
                        {appointment._customerFullName}
                        <AppointmentStatusBadge status={appointment.status} />
                      </p>
                      <p className="truncate text-xs text-slate-300">{appointment._servicesText || "Sin servicios"}</p>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{formatTimeRange(appointment.startsAt, appointment.endsAt)}</span>
                        <span className="inline-flex items-center gap-1"><User className="h-3 w-3" />{appointment.employeeName || "Sin asignar"}</span>
                        {showOtherDays && !isSameLocalDay(appointment.startsAt) && (
                          <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(appointment.startsAt).toLocaleDateString("es-CO")}</span>
                        )}
                      </p>
                    </div>
                    <span className="shrink-0 text-lg font-bold tabular-nums text-white">{formatCurrency(appointment._total)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      
      <aside id="pos-appointment-checkout" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 lg:sticky lg:top-4 lg:self-start shadow-xl">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">Cobro de cita</h2>
        {!selected ? (
          <p className="py-8 text-center text-sm text-slate-500">Selecciona una cita de la lista para cobrarla.</p>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-white">{selected._customerFullName}</p>
              <p className="text-xs text-slate-400">
                {formatTimeRange(selected.startsAt, selected.endsAt)} · {formatDuration(selected._totalDuration)}
              </p>
            </div>
            <ul className="divide-y divide-slate-800/60 rounded-xl bg-slate-950/50 px-3 py-1 border border-slate-800">
              {selected.services.map((s) => (
                <li key={s.serviceOfferingId} className="flex justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 truncate text-slate-200">{s.name}</span>
                  <span className="shrink-0 tabular-nums text-white">{formatCurrency(s.priceAtBooking)}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500">Precio acordado al agendar. La comisión va para {selected.employeeName || "el empleado asignado"}.</p>
            <PaymentMethodSelector value={method} onChange={setMethod} />
            <div className="flex items-end justify-between">
              <span className="text-sm text-slate-400">Total a cobrar</span>
              <span className="text-3xl font-bold tabular-nums text-white">{formatCurrency(selected._total)}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              style={{ backgroundColor: primaryColor }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-base font-semibold text-white transition-colors hover:opacity-90 shadow-md"
            >
              <CheckCircle2 className="h-5 w-5" />
              Cobrar cita
            </button>
          </div>
        )}
      </aside>
      
      <ChargeConfirmModal
        isOpen={showConfirm && Boolean(selected)}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Cobrar y finalizar cita"
        items={confirmItems}
        total={selected?._total ?? 0}
        method={method}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}