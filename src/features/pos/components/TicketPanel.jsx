import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { formatCurrency } from "../../../lib/format";
import PaymentMethodSelector from "./PaymentMethodSelector";
import { useBranding } from "../../../contexts/BrandingContext";

export default function TicketPanel({ 
  lines, 
  total, 
  method, 
  onMethodChange, 
  onChangeQuantity, 
  onRemove, 
  onCharge, 
  disabled 
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  return (
    <aside id="pos-ticket-panel" className="flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-xl">
      <div className="mb-3 flex items-center gap-2 border-b border-slate-800 pb-3">
        <ShoppingCart className="h-5 w-5 text-slate-400" />
        <h2 className="text-sm font-semibold text-white">Ticket Actual</h2>
        <span className="ml-auto rounded-full bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
          {lines.length} ítems
        </span>
      </div>

      <ul className="min-h-24 flex-1 divide-y divide-slate-800/60 overflow-y-auto">
        {lines.map((line) => (
          <li key={line.key} className="flex items-center gap-3 py-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-white">{line.name}</p>
              <p className="truncate text-xs text-slate-400">
                {line.kind === "service" ? (line.employeeName ? `Atribuido a ${line.employeeName}` : "Servicio") : "Producto"} ·{" "}
                {formatCurrency(line.unitPrice)}
              </p>
            </div>
            {line.kind === "product" && (
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" aria-label="Quitar uno" onClick={() => onChangeQuantity(line.key, -1)} className="cursor-pointer rounded-md bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 transition-colors">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-semibold tabular-nums text-white">{line.quantity}</span>
                <button
                  type="button"
                  aria-label="Agregar uno"
                  disabled={line.quantity >= (line.maxQuantity ?? Infinity)}
                  onClick={() => onChangeQuantity(line.key, 1)}
                  className="cursor-pointer rounded-md bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <span className="w-24 shrink-0 text-right font-semibold tabular-nums text-white">
              {formatCurrency(line.unitPrice * line.quantity)}
            </span>
            <button type="button" aria-label={`Quitar ${line.name}`} onClick={() => onRemove(line.key)} className="shrink-0 cursor-pointer text-slate-500 transition-colors hover:text-rose-400">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
        {lines.length === 0 && (
          <li className="flex h-full flex-col items-center justify-center py-10 text-center">
            <ShoppingCart className="mb-3 h-8 w-8 text-slate-600" />
            <p className="text-sm text-slate-400">El ticket está vacío</p>
            <p className="mt-1 text-xs text-slate-500">Agrega servicios o productos.</p>
          </li>
        )}
      </ul>

      <div className="mt-4 space-y-4 border-t border-slate-800 pt-4">
        <div id="pos-payment-method">
          <PaymentMethodSelector
            value={method}
            onChange={onMethodChange}
            disabled={disabled}
          />
        </div>
        <div className="flex items-end justify-between rounded-xl border border-slate-800 bg-slate-950/40 p-3">
          <span className="text-sm font-medium text-slate-400">Total a cobrar</span>
          <span className="text-2xl font-bold tabular-nums text-white">{formatCurrency(total)}</span>
        </div>
        <button
          id="pos-charge-button"
          type="button"
          disabled={disabled || lines.length === 0}
          onClick={onCharge}
          style={{ backgroundColor: primaryColor }}
          className="w-full cursor-pointer rounded-xl py-3 text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 shadow-md"
        >
          Cobrar {formatCurrency(total)}
        </button>
      </div>
    </aside>
  );
}