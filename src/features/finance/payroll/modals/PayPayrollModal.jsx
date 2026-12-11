import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";
import { useBranch } from "../../../../contexts/BranchContext";
import { useToast } from "../../../../contexts/ToastContext";
import { useBranding } from "../../../../contexts/BrandingContext";
import { formatCurrency, formatPeriod, parseMoneyInput } from "../../../../lib/format";
import PaymentMethodSelector from "../../../pos/components/PaymentMethodSelector";
import { useLiveStats } from "../../boxes/hooks/useLiveStats";
import { expensesApi } from "../../expenses/services/expensesApi";

const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400";

export default function PayPayrollModal({ payroll, onClose, onPaid }) {
  const { showSuccess, showError } = useToast();
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { catalog, branchId: activeBranchId } = useBranch();

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!payroll) return;
    setAmount(String(payroll.balance));
    setMethod("CASH");
    setDescription(`Pago de nómina ${formatPeriod(payroll.periodStart, payroll.periodEnd)} · ${payroll.employeeName}`);
  }, [payroll]);

  const branchId = useMemo(
    () => (payroll ? (catalog.employees.find((e) => e.id === payroll.employeeId)?.branchId ?? activeBranchId) : null),
    [payroll, catalog.employees, activeBranchId],
  );
  const branchName = catalog.branches.find((b) => b.id === branchId)?.name;
  const live = useLiveStats(branchId, { enabled: Boolean(payroll) && method === "CASH" });

  const amountNumber = parseMoneyInput(amount);
  const balance = payroll?.balance ?? 0;

  let problem = "";
  if (!branchId) problem = "No se pudo determinar la sucursal del empleado.";
  else if (!Number.isFinite(amountNumber) || amountNumber <= 0) problem = "Ingresa un monto mayor que cero.";
  else if (amountNumber > balance + 0.005) problem = `El monto supera el saldo pendiente (${formatCurrency(balance)}).`;
  else if (method === "CASH") {
    if (!live.isReady) problem = "Consultando la caja…";
    else if (!live.stats) problem = `No hay caja abierta en ${branchName ?? "la sucursal"}. Ábrela o paga por transferencia.`;
    else if (amountNumber > live.stats.expectedCash + 0.005) {
      problem = `La caja solo tiene ${formatCurrency(live.stats.expectedCash)} de efectivo esperado. Paga una parte o usa transferencia.`;
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (problem || !payroll) return;
    setIsSaving(true);
    try {
      await expensesApi.create({
        branchId,
        cashSessionId: method === "CASH" ? live.stats.boxId : null,
        payrollId: payroll.id,
        expenseType: "PAYROLL",
        paymentType: method,
        amount: amountNumber,
        description: description.trim() || "Pago de nómina",
      });
      showSuccess(amountNumber >= balance - 0.005 ? "Liquidación pagada por completo." : "Pago parcial registrado.");
      onPaid?.();
      onClose();
    } catch (err) {
      showError(err.message || "No se pudo registrar el pago.");
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 transition focus:outline-none disabled:opacity-50";
  const focusProps = {
    onFocus: (e) => {
      e.target.style.borderColor = primaryColor;
      e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
    },
    onBlur: (e) => {
      e.target.style.borderColor = "";
      e.target.style.boxShadow = "none";
    },
  };

  return (
    <Modal
      isOpen={Boolean(payroll)}
      onClose={() => !isSaving && onClose()}
      title="Pagar liquidación"
      subtitle={payroll ? `${payroll.employeeName} · ${formatPeriod(payroll.periodStart, payroll.periodEnd)}` : undefined}
      size="md"
    >
      {payroll && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Total ganado</span>
              <span className="tabular-nums text-white">{formatCurrency(payroll.totalEarned)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Ya pagado</span>
              <span className="tabular-nums text-emerald-400">{formatCurrency(payroll.totalPaid)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800/80 pt-2">
              <span className="font-semibold text-slate-200">Saldo pendiente</span>
              <span className="font-bold tabular-nums text-white">{formatCurrency(balance)}</span>
            </div>
          </div>

          <div>
            <label htmlFor="pay-amount" className={label}>Monto a pagar</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">$</span>
              <input
                id="pay-amount"
                type="number"
                min="0"
                step="any"
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isSaving}
                className={`${inputClass} pl-8`}
                {...focusProps}
              />
            </div>
            <button type="button" onClick={() => setAmount(String(balance))} className="mt-1.5 cursor-pointer text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors">
              Pagar el saldo completo
            </button>
          </div>

          <div>
            <p className={label}>Método de pago</p>
            <PaymentMethodSelector value={method} onChange={setMethod} disabled={isSaving} />
            {method === "CASH" && live.stats && (
              <p className="mt-1.5 text-xs text-slate-500">
                Sale de la caja abierta de {branchName ?? "la sucursal"} · efectivo esperado {formatCurrency(live.stats.expectedCash)}.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pay-description" className={label}>Descripción</label>
            <input id="pay-description" value={description} onChange={(e) => setDescription(e.target.value)} disabled={isSaving} className={inputClass} {...focusProps} />
          </div>

          {problem && (
            <p className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              {problem}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row">
            <button type="button" onClick={onClose} disabled={isSaving} className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50 sm:flex-1">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={Boolean(problem) || isSaving}
              style={{ backgroundColor: primaryColor }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Registrar pago
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}