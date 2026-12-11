import React from "react";
import { Loader2, AlertCircle, User, DollarSign } from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";

export function formatCurrency(amount) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function fmtDateTime(val) {
  if (!val) return "—";
  const date = new Date(val);
  return `${date.toLocaleDateString("es-CO", { day: "2-digit", month: "short" })}, ${date.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}`;
}

const STATUS_STYLES = {
  OPEN: {
    label: "Abierta",
    classes: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  CLOSED: {
    label: "Cerrada",
    classes: "bg-slate-800 text-slate-400 border-slate-700",
    dot: "bg-slate-500",
  },
  ANNULLED: {
    label: "Anulada",
    classes: "bg-rose-500/10 text-rose-300 border-rose-500/30",
    dot: "bg-rose-400",
  },
};

export function StatusBadge({ status }) {
  const cfg = STATUS_STYLES[status] || STATUS_STYLES.CLOSED;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export default function BoxDetailsModal({
  isOpen,
  onClose,
  isLoadingBox,
  boxError,
  boxReport,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Detalles de Caja" size="lg">
      {isLoadingBox ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
          <span className="text-sm font-medium">
            Cargando reporte de caja...
          </span>
        </div>
      ) : boxError ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {boxError}
        </div>
      ) : boxReport ? (
        <div className="space-y-5 text-sm">
          {/* Header / Estado de la caja */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Apertura
              </span>
              <p className="mt-0.5 font-medium text-slate-200">
                {fmtDateTime(boxReport.openedAt)}
              </p>
            </div>
            <StatusBadge status={boxReport.status} />
          </div>

          {/* Usuarios involucrados */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
              <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <User className="h-3.5 w-3.5" /> Abrió
              </p>
              <p className="font-medium text-white">
                {boxReport.openedByUserName || boxReport.openedByUser || "—"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
              <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <User className="h-3.5 w-3.5" /> Cerró
              </p>
              <p className="font-medium text-white">
                {boxReport.closedByUserName || boxReport.closedByUser || "—"}
              </p>
            </div>
          </div>

          {/* Resumen Financiero */}
          <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <DollarSign className="h-3.5 w-3.5" /> Resumen Operativo
            </p>

            {[
              {
                label: "Efectivo estimado",
                value: formatCurrency(boxReport.estimatedCash),
              },
              {
                label: "Efectivo real",
                value:
                  boxReport.actualCash !== null
                    ? formatCurrency(boxReport.actualCash)
                    : "Sin registrar",
              },
              {
                label: "Diferencia / Descuadre",
                value: formatCurrency(boxReport.cashDifference),
                color:
                  (boxReport.cashDifference || 0) < 0
                    ? "text-rose-300"
                    : "text-emerald-300",
              },
              {
                label: "Pagos digitales",
                value: formatCurrency(boxReport.digitalPaymentsTotal),
                color: "text-sky-300",
              },
              {
                label: "Gastos de caja",
                value: formatCurrency(boxReport.totalExpenses),
                color: "text-rose-300",
              },
              {
                label: "Servicios cobrados",
                value: `${boxReport.totalTickets || 0} servicios`,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between border-b border-slate-800/60 py-1.5 last:border-0"
              >
                <span className="text-slate-400">{row.label}</span>
                <span
                  className={`font-semibold tabular-nums ${row.color || "text-white"}`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {/* Desglose por medio de pago */}
          {boxReport.paymentBreakdown?.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Desglose por medio de pago
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {boxReport.paymentBreakdown.map((item) => (
                  <div
                    key={item.paymentType}
                    className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/40 p-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {item.paymentType}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {item.count} transacciones
                      </p>
                    </div>
                    <p className="text-sm font-bold tabular-nums text-emerald-300">
                      {formatCurrency(item.total)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
}
