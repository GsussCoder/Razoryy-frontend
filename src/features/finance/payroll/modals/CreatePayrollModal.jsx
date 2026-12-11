import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Calculator, Loader2 } from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";
import { useBranch } from "../../../../contexts/BranchContext";
import { useBranding } from "../../../../contexts/BrandingContext";
import { addDaysToDateKey, formatCurrency, formatPeriod, toLocalDateKey } from "../../../../lib/format";
import { payrollApi } from "../services/payrollApi";

const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400";

export default function CreatePayrollModal({ isOpen, onClose, onCreate, payrolls = [] }) {
  const { catalog } = useBranch();
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const today = toLocalDateKey();
  const firstDayOfMonth = `${today.slice(0, 8)}01`;

  const [employeeId, setEmployeeId] = useState("");
  const [from, setFrom] = useState(firstDayOfMonth);
  const [to, setTo] = useState(today);
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState("");
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setEmployeeId("");
    setFrom(firstDayOfMonth);
    setTo(today);
    setPreview(null);
    setPreviewError("");
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setPreview(null);
    setPreviewError("");
  }, [employeeId, from, to]);

  const branchName = (branchId) => catalog.branches.find((b) => b.id === branchId)?.name;

  const handleEmployeeChange = (id) => {
    setEmployeeId(id);
    const ends = payrolls.filter((p) => p.employeeId === id).map((p) => p.periodEnd).sort();
    const last = ends[ends.length - 1];
    if (!last) {
      setFrom(firstDayOfMonth);
      return;
    }
    const next = addDaysToDateKey(last, 1);
    setFrom(next > today ? today : next);
  };

  const rangeError =
    !from || !to ? "Indica el periodo." : from > to ? "La fecha inicial no puede ser posterior a la final." : to > today ? "El periodo no puede terminar en el futuro." : "";

  const overlapping = useMemo(
    () =>
      employeeId && !rangeError
        ? payrolls.find((p) => p.employeeId === employeeId && p.periodStart <= to && p.periodEnd >= from)
        : null,
    [payrolls, employeeId, from, to, rangeError],
  );

  const canPreview = employeeId && !rangeError && !overlapping && !isPreviewing;
  const canCreate = preview && preview.totalEarned > 0 && !isSaving;

  const handlePreview = async () => {
    setIsPreviewing(true);
    setPreviewError("");
    try {
      setPreview(await payrollApi.preview({ employeeId, from, to }));
    } catch (err) {
      setPreview(null);
      setPreviewError(err.message || "No se pudo calcular la vista previa.");
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleCreate = async () => {
    setIsSaving(true);
    try {
      await onCreate({ employeeId, periodStart: from, periodEnd: to });
      onClose();
    } catch {
      // el hook ya mostró el error
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 transition focus:outline-none disabled:opacity-50 scheme-dark";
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
    <Modal isOpen={isOpen} onClose={() => !isSaving && onClose()} title="Nueva liquidación" subtitle="Congela las comisiones de un empleado en un periodo" size="lg">
      <div className="space-y-4">
        <div>
          <label className={label} htmlFor="payroll-employee">Empleado</label>
          <select
            id="payroll-employee"
            className={`${inputClass} cursor-pointer`}
            value={employeeId}
            onChange={(e) => handleEmployeeChange(e.target.value)}
            disabled={isSaving}
            {...focusProps}
          >
            <option value="">Selecciona un empleado…</option>
            {catalog.employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
                {branchName(e.branchId) ? ` · ${branchName(e.branchId)}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="payroll-from">Desde</label>
            <input id="payroll-from" type="date" max={today} value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} disabled={isSaving} {...focusProps} />
          </div>
          <div>
            <label className={label} htmlFor="payroll-to">Hasta</label>
            <input id="payroll-to" type="date" max={today} value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} disabled={isSaving} {...focusProps} />
          </div>
        </div>

        {rangeError && employeeId && <p className="text-xs text-amber-400">{rangeError}</p>}

        {overlapping && (
          <p className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            Este periodo se cruza con una liquidación existente ({formatPeriod(overlapping.periodStart, overlapping.periodEnd)}). Elige otras fechas.
          </p>
        )}

        <button
          type="button"
          onClick={handlePreview}
          disabled={!canPreview}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPreviewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calculator className="h-4 w-4" />}
          Calcular comisiones
        </button>

        {previewError && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">{previewError}</p>}

        {preview && (
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Servicios en el periodo</span>
              <span className="font-medium tabular-nums text-white">{preview.serviceCount}</span>
            </div>
            <div className="flex items-end justify-between border-t border-slate-800/80 pt-2.5">
              <span className="font-semibold text-slate-200">Total a liquidar</span>
              <span className="text-2xl font-bold tabular-nums text-emerald-400">{formatCurrency(preview.totalEarned)}</span>
            </div>
            {preview.totalEarned <= 0 && <p className="pt-1 text-xs text-amber-300">No hay comisiones en este periodo, no se puede generar.</p>}
          </div>
        )}

        <p className="text-xs text-slate-500">
          Solo cuentan los cobros no anulados. Si se anula un cobro después de generar la liquidación, el total no cambia.
        </p>

        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-800 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={!canCreate}
            style={{ backgroundColor: primaryColor }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Generar liquidación
          </button>
        </div>
      </div>
    </Modal>
  );
}