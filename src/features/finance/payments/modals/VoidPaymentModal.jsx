import { useEffect, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";
import { PAYMENT_METHOD_LABELS, formatCurrency, formatDateTime } from "../../../../lib/format";
import { useBranding } from "../../../../contexts/BrandingContext";

const MIN_REASON_LENGTH = 5;

export default function VoidPaymentModal({ payment, onClose, onConfirm, isSubmitting = false }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  
  const [reason, setReason] = useState("");
  
  useEffect(() => {
    if (payment) setReason("");
  }, [payment]);

  const trimmed = reason.trim();
  const isValid = trimmed.length >= MIN_REASON_LENGTH;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isValid || !payment) return;
    try {
      await onConfirm(payment.id, trimmed);
      onClose();
    } catch {}
  };

  return (
    <Modal isOpen={Boolean(payment)} onClose={() => !isSubmitting && onClose()} title="Anular pago" size="md">
      {payment && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Fecha</span>
              <span className="text-white">{formatDateTime(payment.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Registrado por</span>
              <span className="text-white">{payment.userName || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Método</span>
              <span className="text-white">{PAYMENT_METHOD_LABELS[payment.paymentType] || payment.paymentType}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800/80 pt-2">
              <span className="font-semibold text-slate-200">Monto</span>
              <span className="font-bold tabular-nums text-white">{formatCurrency(payment.amount)}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>
              El pago dejará de contarse en la caja y en los reportes. Solo se puede anular mientras su caja siga
              abierta, y la acción no se puede deshacer. Si incluía productos, el stock no se repone automáticamente.
            </p>
          </div>

          <div>
            <label htmlFor="void-reason" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Motivo de la anulación <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="void-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={isSubmitting}
              placeholder="Ej.: cobro duplicado, método de pago equivocado…"
              className="w-full resize-none rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-3 text-sm text-white placeholder:text-slate-600 transition focus:outline-none disabled:opacity-50"
              onFocus={(e) => {
                e.target.style.borderColor = primaryColor;
                e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "";
                e.target.style.boxShadow = "none";
              }}
            />
            <p className="mt-1.5 text-xs text-slate-500">Obligatorio (mínimo {MIN_REASON_LENGTH} caracteres).</p>
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50 sm:flex-1"
            >
              Volver
            </button>
            <button
              type="submit"
              disabled={!isValid || isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Anular pago
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}