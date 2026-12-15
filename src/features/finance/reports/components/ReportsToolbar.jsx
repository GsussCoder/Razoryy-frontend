import { Building2, Calendar, RefreshCw } from "lucide-react";
import PrimaryButton from "../../../../shared/components/ui/PrimaryButton";
import { useBranding } from "../../../../contexts/BrandingContext";

/**
 * Filtros de la página de reportes: rango de fechas, sucursal (según la pestaña) y recarga.
 *  - branchMode "none": no se muestra el selector.
 *  - "optional": incluye "Todas las sucursales" (value null).
 *  - "required": exige una sucursal concreta.
 */
export default function ReportsToolbar({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onRefresh,
  branchMode = "none",
  branchValue = null,
  onBranchChange,
  branches = [],
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const inputClass =
    "scheme-dark bg-slate-950/80 border border-slate-700/80 text-white rounded-lg text-xs px-2.5 py-2 focus:outline-none transition-all";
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
    <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
      {branchMode !== "none" && branches.length > 1 && (
        <label className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 backdrop-blur-xl">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="sr-only">Sucursal</span>
          <select
            value={branchValue ?? ""}
            onChange={(e) => onBranchChange(e.target.value || null)}
            className={`${inputClass} cursor-pointer`}
            {...focusProps}
          >
            {branchMode === "optional" && <option value="">Todas las sucursales</option>}
            {branchMode === "required" && !branchValue && <option value="">Elige una sucursal…</option>}
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
      )}

      <div id="reports-date-filters" className="flex-1 rounded-xl border border-slate-800 bg-slate-900/70 p-2 backdrop-blur-xl sm:px-3 sm:py-1.5 md:flex-none">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-400 sm:hidden">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>Rango de fechas:</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <div className="hidden items-center gap-1.5 text-xs font-medium text-slate-400 sm:flex">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>Desde:</span>
          </div>
          <input type="date" value={startDate} max={endDate || undefined} onChange={(e) => onStartDateChange(e.target.value)} className={inputClass} aria-label="Desde" {...focusProps} />
          <span className="hidden text-xs font-medium text-slate-500 sm:inline">hasta</span>
          <input type="date" value={endDate} min={startDate || undefined} onChange={(e) => onEndDateChange(e.target.value)} className={inputClass} aria-label="Hasta" {...focusProps} />
        </div>
      </div>

      <PrimaryButton onClick={onRefresh} icon={RefreshCw} className="!px-3 !py-2.5">
        <span className="sr-only">Recargar datos</span>
      </PrimaryButton>
    </div>
  );
}
