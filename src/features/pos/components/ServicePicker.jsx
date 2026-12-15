import { useMemo, useState } from "react";
import { Info, Scissors, Search } from "lucide-react";
import { formatCurrency } from "../../../lib/format";
import { formatDuration } from "../../appointments/utils/appointmentFormatters";
import { useBranding } from "../../../contexts/BrandingContext";

export default function ServicePicker({ services, employees, canAttribute, currentUserName, onAdd }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  
  const [search, setSearch] = useState("");
  const [employeeId, setEmployeeId] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? services.filter((s) => s.name.toLowerCase().includes(term)) : services;
  }, [services, search]);

  const employee = employees.find((e) => e.id === employeeId) ?? null;
  const blocked = canAttribute && !employee;

  return (
    <div id="pos-service-picker" className="space-y-4">
      {canAttribute ? (
        <div>
          <label htmlFor="pos-employee" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
            Empleado que realizó el servicio
          </label>
          <select
            id="pos-employee"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-3 text-sm text-white focus:outline-none"
            onFocus={(e) => {
              e.target.style.borderColor = primaryColor;
              e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "";
              e.target.style.boxShadow = "none";
            }}
          >
            <option value="">Selecciona un empleado…</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          {employees.length === 0 && <p className="mt-1 text-xs text-amber-400">No hay empleados activos en esta sucursal.</p>}
        </div>
      ) : (
        <p className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
          El servicio se registra a tu nombre{currentUserName ? ` (${currentUserName})` : ""} y la comisión es tuya.
        </p>
      )}

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar servicio…"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          onFocus={(e) => {
            e.target.style.borderColor = primaryColor;
            e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "";
            e.target.style.boxShadow = "none";
          }}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((service) => (
          <button
            key={service.id}
            type="button"
            disabled={blocked}
            onClick={() => onAdd(service, employee)}
            title={blocked ? "Primero selecciona el empleado" : "Agregar al ticket"}
            className="flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-800/80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-white">
              <Scissors className="h-4 w-4 text-indigo-400" />
              {service.name}
            </span>
            <span className="text-lg font-bold tabular-nums text-emerald-400">{formatCurrency(service.price)}</span>
            {service.duration > 0 && <span className="text-xs text-slate-400">{formatDuration(service.duration)}</span>}
          </button>
        ))}
        {filtered.length === 0 && <p className="col-span-full py-6 text-center text-sm text-slate-500">No se encontraron servicios.</p>}
      </div>
    </div>
  );
}