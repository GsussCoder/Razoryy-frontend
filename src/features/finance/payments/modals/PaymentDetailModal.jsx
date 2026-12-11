import { useEffect, useState } from "react";
import { Loader2, Receipt, User, Building2, Ban } from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";
import { paymentsApi } from "../services/paymentsApi";
import {
  formatCurrency,
  formatDateTime,
  PAYMENT_METHOD_LABELS,
} from "../../../../lib/format";

const ORIGIN_BADGE = {
  APPOINTMENT: {
    label: "Cita",
    className: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  },
  SERVICE: {
    label: "Servicio",
    className: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  },
  PRODUCT: {
    label: "Producto",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
};

export default function PaymentDetailModal({ paymentId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!paymentId) {
      setDetail(null);
      return;
    }
    setIsLoading(true);
    setError("");
    paymentsApi
      .getById(paymentId)
      .then(setDetail)
      .catch((e) => setError(e.message || "Error al cargar el detalle."))
      .finally(() => setIsLoading(false));
  }, [paymentId]);

  return (
    <Modal
      isOpen={Boolean(paymentId)}
      onClose={onClose}
      title="Detalle del pago"
      size="lg"
    >
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        </div>
      )}

      {error && (
        <p className="py-8 text-center text-sm text-rose-400">{error}</p>
      )}

      {detail && !isLoading && (
        <div className="space-y-5">
          {/* Resumen superior */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  detail.status === "VOIDED"
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                }`}
              >
                {detail.status === "VOIDED" ? "Anulado" : "Completado"}
              </span>
              <span className="text-xs text-slate-400">
                {PAYMENT_METHOD_LABELS[detail.paymentMethod] ||
                  detail.paymentMethod}
              </span>
              <span className="text-xs text-slate-500">
                {formatDateTime(detail.createdAt)}
              </span>
            </div>
            <p className="text-xl font-bold tabular-nums text-white">
              {formatCurrency(detail.amount)}
            </p>
          </div>

          {/* Metadatos */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Registrado por
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <User className="h-3.5 w-3.5 text-slate-500" />
                {detail.createdByName}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Sucursal
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Building2 className="h-3.5 w-3.5 text-slate-500" />
                {detail.branchName}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Método
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Receipt className="h-3.5 w-3.5 text-slate-500" />
                {PAYMENT_METHOD_LABELS[detail.paymentMethod] ||
                  detail.paymentMethod}
              </p>
            </div>
          </div>

          {/* Bloque de anulación */}
          {detail.status === "VOIDED" && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.05] p-4">
              <Ban className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <div>
                <p className="text-xs font-semibold text-rose-300">
                  Anulado por {detail.voidedByName}
                </p>
                {detail.voidedAt && (
                  <p className="mt-0.5 text-xs text-rose-400/70">
                    {formatDateTime(detail.voidedAt)}
                  </p>
                )}
                {detail.voidReason && (
                  <p className="mt-1.5 text-sm text-rose-200/80 italic">
                    "{detail.voidReason}"
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Tabla de ítems */}
          <div className="overflow-hidden rounded-xl border border-slate-800">
            <div className="border-b border-slate-800 bg-slate-950/60 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Ítems ({detail.items.length})
              </p>
            </div>
            <div className="divide-y divide-slate-800/60">
              {detail.items.map((item) => {
                const badge =
                  ORIGIN_BADGE[item.originType] || ORIGIN_BADGE.SERVICE;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <p className="truncate text-sm font-medium text-white">
                          {item.originName}
                        </p>
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                        <span>Cant: {item.quantity}</span>
                        <span>{formatCurrency(item.unitPrice)}/u</span>
                        {item.employeeName && (
                          <span>Emp: {item.employeeName}</span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums text-white">
                        {formatCurrency(item.subtotal)}
                      </p>
                      {item.payoutAmount > 0 && (
                        <p className="text-xs tabular-nums text-emerald-400">
                          Comisión {item.payoutRate}% →{" "}
                          {formatCurrency(item.payoutAmount)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cerrar */}
          <div className="flex justify-end border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
