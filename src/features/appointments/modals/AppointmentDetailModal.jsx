import {
  Building2,
  Calendar,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  Scissors,
  User,
} from "lucide-react";
import Modal from "../../../shared/components/ui/Modal";
import { AppointmentStatusBadge } from "../components/appointments/AppointmentStatusBadge";
import {
  ACTION_META,
  formatCurrency,
  formatDate,
  formatDuration,
  formatTimeRange,
  getAvailableActions,
} from "../utils/appointmentFormatters";
import { useAuth } from "../../../contexts/AuthContext";

export function AppointmentDetailModal({
  appointment,
  onClose,
  onRequestAction,
}) {
  const isOpen = Boolean(appointment);
  const { user } = useAuth();
  const actions = getAvailableActions(appointment?._statusKey, user?.role);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Detalle de la cita"
      subtitle={
        appointment
          ? `${formatDate(appointment.startsAt, { full: true })} · ${formatTimeRange(appointment.startsAt, appointment.endsAt)}`
          : ""
      }
      size="lg"
    >
      {appointment && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <AppointmentStatusBadge status={appointment.status} />
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                Duración total: {formatDuration(appointment._totalDuration)}
              </span>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Total reserva
              </p>
              <p className="text-xl font-bold tabular-nums text-emerald-400">
                {formatCurrency(appointment._total)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Cliente
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {appointment._customerFullName}
              </p>
              <div className="mt-2 space-y-1.5 text-xs text-slate-400">
                {appointment.customerNumber && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-500" />
                    <span>{appointment.customerNumber}</span>
                  </p>
                )}
                {appointment.customerEmail && (
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-500" />
                    <span className="truncate">
                      {appointment.customerEmail}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Atención y sede
              </p>
              <div className="mt-2 space-y-2 text-xs text-slate-300">
                <p className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-slate-500" />
                  <span>{appointment.employeeName || "Sin asignar"}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-slate-500" />
                  <span>{appointment.branchName || "Sin sucursal"}</span>
                </p>
                <p className="flex items-center gap-2 text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  <span className="capitalize">
                    {formatDate(appointment.startsAt, { full: true })}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {appointment.reason && (
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 text-xs text-slate-300">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="font-medium text-slate-400">Nota / motivo</p>
                <p className="mt-0.5 text-slate-200">{appointment.reason}</p>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Scissors className="h-3.5 w-3.5 text-slate-500" />
                Servicios contratados ({appointment.services?.length || 0})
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
                    className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-100">
                        {service.name}
                      </p>
                      <p className="text-xs text-slate-500">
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

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 sm:w-auto"
            >
              Cerrar
            </button>
            {actions.length > 0 && (
              <div className="flex flex-col gap-2 sm:flex-row">
                {actions.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onRequestAction(type, appointment)}
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition ${ACTION_META[type].outline}`}
                  >
                    {ACTION_META[type].label} cita
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
