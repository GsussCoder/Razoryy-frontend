import { useMemo } from "react";
import { Building2, Calendar, Clock, Eye, Scissors, User } from "lucide-react";
import { AppointmentStatusBadge } from "../components/appointments/AppointmentStatusBadge.jsx";
import {
  ACTION_META,
  formatCurrency,
  formatDate,
  formatDuration,
  formatTimeRange,
  getAvailableActions,
} from "../utils/appointmentFormatters.js";

export function useAppointmentColumns({
  primaryColor,
  role,
  onView,
  onAction,
}) {
  return useMemo(
    () => [
      {
        header: "Fecha y hora",
        accessor: "startsAt",
        render: (_, row) => (
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 font-medium text-white">
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              <span className="capitalize">{formatDate(row.startsAt)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="h-3 w-3 text-slate-500" />
              <span>{formatTimeRange(row.startsAt, row.endsAt)}</span>
              {row._totalDuration > 0 && (
                <span className="text-slate-500">
                  · {formatDuration(row._totalDuration)}
                </span>
              )}
            </div>
          </div>
        ),
      },
      {
        header: "Cliente",
        accessor: "_customerFullName",
        render: (name, row) => (
          <div className="min-w-36">
            <p className="font-semibold text-white">{name}</p>
            <p className="text-xs text-slate-400">
              {row.customerNumber || row.customerEmail || "Sin contacto"}
            </p>
          </div>
        ),
      },
      {
        header: "Servicios",
        accessor: "_servicesText",
        render: (_, row) => {
          const services = row.services || [];
          if (services.length === 0) {
            return (
              <span className="text-xs text-slate-500">Sin servicios</span>
            );
          }
          return (
            <div className="flex max-w-56 items-center gap-1.5">
              <Scissors
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: primaryColor }}
              />
              <span
                className="truncate text-slate-200"
                title={row._servicesText}
              >
                {services[0]?.name}
              </span>
              {services.length > 1 && (
                <span className="shrink-0 rounded-full border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                  +{services.length - 1}
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: "Atiende / Sede",
        accessor: "employeeName",
        render: (employeeName, row) => (
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 text-slate-200">
              <User className="h-3.5 w-3.5 text-slate-500" />
              <span>{employeeName || "Sin asignar"}</span>
            </p>
            {row.branchName && (
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <Building2 className="h-3 w-3 text-slate-500" />
                <span>{row.branchName}</span>
              </p>
            )}
          </div>
        ),
      },
      {
        header: "Total",
        accessor: "_total",
        render: (total, row) => (
          <span
            className={`font-bold tabular-nums ${
              row._statusKey === "FINISHED"
                ? "text-emerald-400"
                : row._statusKey === "CANCELLED"
                  ? "text-slate-500 line-through"
                  : "text-white"
            }`}
          >
            {formatCurrency(total)}
          </span>
        ),
      },
      {
        header: "Estado",
        accessor: "status",
        render: (status) => <AppointmentStatusBadge status={status} />,
      },
      {
        header: "Acciones",
        accessor: "id",
        render: (_, row) => {
          const actions = getAvailableActions(row._statusKey, role);
          return (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onView(row)}
                title="Ver detalle"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
              >
                <Eye className="h-3.5 w-3.5" />
                Ver
              </button>
              {actions.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onAction(type, row)}
                  title={`${ACTION_META[type].label} cita`}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${ACTION_META[type].row}`}
                >
                  {ACTION_META[type].label}
                </button>
              ))}
            </div>
          );
        },
      },
    ],
    [primaryColor, role, onView, onAction],
  );
}
