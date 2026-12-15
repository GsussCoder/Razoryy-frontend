import { PERIOD_OPTIONS } from "../../utils/appointmentFormatters.js";
import { STATUS_FILTER_TABS } from "../../utils/statusConfig.js";

export function AppointmentFilters({
  id,
  statusFilter,
  onStatusChange,
  counts,
  periodFilter,
  onPeriodChange,
  branchFilter,
  onBranchChange,
  branches = [],
  primaryColor = "#4f46e5",
}) {
  return (
    <div id={id} className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div
        role="tablist"
        aria-label="Filtrar citas por estado"
        className="flex w-full gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5 lg:inline-flex lg:w-auto"
      >
        {STATUS_FILTER_TABS.map((tab) => {
          const isActive = statusFilter === tab.id;
          const count = counts?.[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onStatusChange(tab.id)}
              style={
                isActive
                  ? {
                      backgroundColor: `color-mix(in srgb, ${primaryColor} 14%, transparent)`,
                      borderColor: `color-mix(in srgb, ${primaryColor} 35%, transparent)`,
                    }
                  : undefined
              }
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all sm:text-sm ${
                isActive
                  ? "text-white shadow-sm"
                  : "border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                  isActive
                    ? "bg-slate-950/50 text-white"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={periodFilter}
          onChange={(e) => onPeriodChange(e.target.value)}
          aria-label="Filtrar por periodo"
          className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-200 transition focus:border-slate-600 focus:outline-none"
        >
          {PERIOD_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id} className="bg-slate-900">
              {opt.label}
            </option>
          ))}
        </select>

        {branches.length > 1 && (
          <select
            value={branchFilter}
            onChange={(e) => onBranchChange(e.target.value)}
            aria-label="Filtrar por sucursal"
            className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-200 transition focus:border-slate-600 focus:outline-none"
          >
            <option value="ALL" className="bg-slate-900">
              Todas las sucursales
            </option>
            {branches.map((branch) => (
              <option
                key={branch.id}
                value={branch.id}
                className="bg-slate-900"
              >
                {branch.name}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
