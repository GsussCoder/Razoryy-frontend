import { useState } from "react";
import {
  Building2,
  Calendar,
  Clock,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Scissors,
  User,
} from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";
import { AppointmentStatusBadge } from "../appointments/AppointmentStatusBadge";
import { formatTime12 } from "../../utils/dateHelpers";
import {
  ACTION_META,
  PAYMENT_METHOD_OPTIONS,
  formatCurrency,
  formatDate,
  formatDuration,
  getAppointmentDuration,
  getAppointmentTotal,
  getAvailableActions,
} from "../../utils/appointmentFormatters";

export default function ScheduleCalendarModal({
  appointment,
  onClose,
  actionLoading,
  role,
  onAction,
  primaryColor,
}) {
  const [paymentType, setPaymentType] = useState("CASH");
  const actions = getAvailableActions(appointment?.status, role);
  const total = getAppointmentTotal(appointment);
  const duration = getAppointmentDuration(appointment);

  const subtitle = appointment
    ? `${formatDate(appointment.startsAt, { full: true })} · ${formatTime12(
        appointment.appointmentTime,
      )}`
    : "";

  return (
    <Modal
      isOpen={Boolean(appointment)}
      onClose={onClose}
      title="Detalle de la cita"
      subtitle={subtitle}
      size="md"
    >
      {appointment && (
        <div aria-busy={actionLoading} className="space-y-5">
          {/* Resumen: estado + duración + total */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
            style={
              primaryColor
                ? { borderTopColor: primaryColor, borderTopWidth: 2 }
                : undefined
            }
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <AppointmentStatusBadge status={appointment.status} />
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                {formatDuration(duration)}
              </span>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Total reserva
              </p>
              <p className="text-lg font-bold tabular-nums text-emerald-400">
                {formatCurrency(total)}
              </p>
            </div>
          </div>

          {/* Cliente + Atención */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Cliente
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                {appointment.customerName} {appointment.customerLastname}
              </p>
              <div className="mt-1.5 space-y-1 text-xs text-slate-400">
                {appointment.customerNumber && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-slate-500" />
                    <span>{appointment.customerNumber}</span>
                  </p>
                )}
                {appointment.customerEmail && (
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3 w-3 text-slate-500" />
                    <span className="truncate">
                      {appointment.customerEmail}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Atención
              </p>
              <div className="mt-1.5 space-y-1.5 text-xs text-slate-300">
                <p className="flex items-center gap-1.5">
                  <User className="h-3 w-3 text-slate-500" />
                  <span>{appointment.userName || "Sin asignar"}</span>
                </p>
                {appointment.branchName && (
                  <p className="flex items-center gap-1.5">
                    <Building2 className="h-3 w-3 text-slate-500" />
                    <span>{appointment.branchName}</span>
                  </p>
                )}
                <p className="flex items-center gap-1.5 text-slate-400">
                  <Calendar className="h-3 w-3 text-slate-500" />
                  <span className="capitalize">
                    {formatDate(appointment.startsAt, { full: true })}
                  </span>
                </p>
                <p className="flex items-center gap-1.5 text-slate-400">
                  <Clock className="h-3 w-3 text-slate-500" />
                  <span className="tabular-nums">
                    {formatTime12(appointment.appointmentTime)}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Notas */}
          {appointment.reason && (
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 text-xs text-slate-300">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="font-medium text-slate-400">Nota / motivo</p>
                <p className="mt-0.5 text-slate-200">{appointment.reason}</p>
              </div>
            </div>
          )}

          {/* Servicios */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Scissors className="h-3.5 w-3.5 text-slate-500" />
                Servicios ({appointment.services?.length || 0})
              </span>
              <span className="text-slate-500">Precio al reservar</span>
            </div>
            {appointment.services?.length > 0 ? (
              <ul className="divide-y divide-slate-800/80">
                {appointment.services.map((service, idx) => (
                  <li
                    key={
                      service.serviceOfferingId || `${appointment.id}-${idx}`
                    }
                    className="flex items-center justify-between gap-3 py-2 text-sm first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-100">
                        {service.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatDuration(service.durationAtBooking)}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-white">
                      {formatCurrency(service.priceAtBooking)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-2 text-xs text-slate-500">
                Sin servicios asociados.
              </p>
            )}
          </div>

          {/* Acciones */}
          {actions.length > 0 && (
            <div className="space-y-3 border-t border-slate-800 pt-4">
              {actions.includes("complete") && (
                <label className="block text-sm text-slate-300">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Método de pago
                  </span>
                  <select
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value)}
                    disabled={actionLoading}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white transition focus:border-slate-600 focus:outline-none disabled:opacity-50"
                  >
                    {PAYMENT_METHOD_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        Cobro en {o.label.toLowerCase()}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={actionLoading}
                  className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  Cerrar
                </button>
                {actions.map((type) => (
                  <button
                    key={type}
                    type="button"
                    disabled={actionLoading}
                    onClick={() =>
                      onAction?.(type, appointment.id, paymentType)
                    }
                    className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${ACTION_META[type].outline}`}
                  >
                    {actionLoading && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    <span>
                      {actionLoading
                        ? "Guardando..."
                        : `${ACTION_META[type].label} cita`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
