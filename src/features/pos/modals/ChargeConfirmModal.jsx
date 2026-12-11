import { Loader2 } from "lucide-react";
import Modal from "../../../shared/components/ui/Modal";
import { PAYMENT_METHOD_LABELS, formatCurrency } from "../../../lib/format";
import { useBranding } from "../../../contexts/BrandingContext";

export default function ChargeConfirmModal({ isOpen, onClose, onConfirm, title = "Confirmar cobro", items, total, method, isSubmitting }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  return (
    <Modal isOpen={isOpen} onClose={() => !isSubmitting && onClose()} title={title} size="md">
      <div className="space-y-4">
        <ul className="divide-y divide-slate-800/60 rounded-xl bg-slate-950/50 px-4 py-1 border border-slate-800">
          {items.map((item) => (
            <li key={item.key} className="flex justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 truncate text-slate-200">
                {item.quantity > 1 ? `${item.quantity} × ` : ""}
                {item.name}
              </span>
              <span className="shrink-0 tabular-nums text-white">{formatCurrency(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        
        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-slate-400">
            <span>Método de pago</span>
            <span className="font-medium text-white">{PAYMENT_METHOD_LABELS[method]}</span>
          </div>
          <div className="flex items-end justify-between border-t border-slate-800 pt-2">
            <span className="text-slate-400">Total</span>
            <span className="text-2xl font-bold tabular-nums text-white">{formatCurrency(total)}</span>
          </div>
        </div>
        
        <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row">
          <button type="button" onClick={onClose} disabled={isSubmitting} className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50 sm:flex-1">
            Volver
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            style={{ backgroundColor: primaryColor }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 sm:flex-1"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirmar cobro
          </button>
        </div>
      </div>
    </Modal>
  );
}