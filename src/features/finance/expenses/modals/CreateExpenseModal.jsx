import { useEffect, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";
import { useBranch } from "../../../../contexts/BranchContext";
import { formatCurrency, parseMoneyInput } from "../../../../lib/format";
import PaymentMethodSelector from "../../../pos/components/PaymentMethodSelector";
import { useLiveStats } from "../../boxes/hooks/useLiveStats";

// PAYROLL no está aquí: la nómina se paga desde "Liquidaciones", ligada a una liquidación concreta.
const EXPENSE_TYPES = [
  { id: "SUPPLIES", label: "Suministros" },
  { id: "UTILITIES", label: "Servicios básicos" },
  { id: "RENT", label: "Renta / arriendo" },
  { id: "OTHER", label: "Otros" },
];

const field =
  "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50";
const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400";

/**
 * Gasto operativo de la sucursal activa. Un gasto en efectivo sale de la caja abierta de esa sucursal
 * (exige caja abierta y no puede superar el efectivo esperado); por transferencia no necesita caja.
 * onSubmit({ branchId, cashSessionId, expenseType, paymentType, amount, description }) debe lanzar si falla.
 */
export default function CreateExpenseModal({ isOpen, onClose, onSubmit, isLoading }) {
  const { branchId, branch } = useBranch();
  const [expenseType, setExpenseType] = useState("SUPPLIES");
  const [method, setMethod] = useState("CASH");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setExpenseType("SUPPLIES");
    setMethod("CASH");
    setAmount("");
    setDescription("");
  }, [isOpen]);

  const live = useLiveStats(branchId, { enabled: isOpen && method === "CASH" });
  const amountNumber = parseMoneyInput(amount);

  let problem = "";
  if (!branchId) problem = "Elige una sucursal para registrar el gasto.";
  else if (!description.trim()) problem = "";
  else if (!Number.isFinite(amountNumber) || amountNumber <= 0) problem = "";
  else if (method === "CASH") {
    if (!live.isReady) problem = "Consultando la caja…";
    else if (!live.stats) problem = `No hay caja abierta en ${branch?.name ?? "la sucursal"}. Ábrela o registra el gasto por transferencia.`;
    else if (amountNumber > live.stats.expectedCash + 0.005) {
      problem = `La caja solo tiene ${formatCurrency(live.stats.expectedCash)} de efectivo esperado.`;
    }
  }

  const incomplete = !description.trim() || !Number.isFinite(amountNumber) || amountNumber <= 0;
  const disabled = Boolean(problem) || incomplete || isLoading;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (disabled) return;
    try {
      await onSubmit({
        branchId,
        cashSessionId: method === "CASH" ? live.stats.boxId : null,
        expenseType,
        paymentType: method,
        amount: amountNumber,
        description: description.trim(),
      });
    } catch {
      // el hook ya mostró el error; el modal queda abierto
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => !isLoading && onClose()} title="Nuevo gasto" subtitle={branch ? `Sucursal: ${branch.name}` : undefined} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={label} htmlFor="expense-description">Descripción</label>
          <input id="expense-description" required placeholder="Ej: Compra de cuchillas, recibo de la luz…" value={description} onChange={(e) => setDescription(e.target.value)} className={field} disabled={isLoading} />
        </div>

        <div>
          <label className={label} htmlFor="expense-type">Categoría</label>
          <select id="expense-type" value={expenseType} onChange={(e) => setExpenseType(e.target.value)} className={field} disabled={isLoading}>
            {EXPENSE_TYPES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">Los pagos de nómina se registran desde Liquidaciones.</p>
        </div>

        <div>
          <label className={label} htmlFor="expense-amount">Monto</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">$</span>
            <input id="expense-amount" type="number" min="0" step="any" inputMode="numeric" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${field} pl-7`} disabled={isLoading} />
          </div>
        </div>

        <div>
          <p className={label}>Método de pago</p>
          <PaymentMethodSelector value={method} onChange={setMethod} disabled={isLoading} />
          {method === "CASH" && live.stats && (
            <p className="mt-1.5 text-xs text-slate-400">Sale de la caja abierta · efectivo esperado {formatCurrency(live.stats.expectedCash)}.</p>
          )}
        </div>

        {problem && (
          <p className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            {problem}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={isLoading} className="w-full cursor-pointer rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-600 disabled:opacity-50 sm:w-auto">
            Cancelar
          </button>
          <button type="submit" disabled={disabled} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Registrar gasto
          </button>
        </div>
      </form>
    </Modal>
  );
}
