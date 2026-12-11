import { useMemo, useState } from "react";
import { Building2, Info, ArrowLeftRight } from "lucide-react";
import { useBranch } from "../../../../contexts/BranchContext";
import { formatCurrency } from "../../../../lib/format";
import DataTable from "../../../../shared/components/ui/DataTable";
import { useAttributionReport } from "../hooks/useAttributionReport";

export function AttributionTab({ startDate, endDate }) {
  const { branches, branchId: activeBranchId } = useBranch();
  const [pickedBranch, setPickedBranch] = useState(null);
  const branchId = pickedBranch ?? activeBranchId;

  const { rows, isLoading, error, validRange } = useAttributionReport({
    branchId,
    from: startDate,
    to: endDate,
  });

  const summary = useMemo(() => {
    const cross = rows.filter((r) => r.isCrossAttributed);
    return {
      services: rows.reduce((sum, r) => sum + r.serviceCount, 0),
      total: rows.reduce((sum, r) => sum + r.totalAmount, 0),
      crossRows: cross.length,
      crossTotal: cross.reduce((sum, r) => sum + r.totalAmount, 0),
    };
  }, [rows]);

  const columns = [
    {
      header: "Cajero (quien registró)",
      accessor: "cashierName",
      render: (value) => (
        <span className="font-medium text-white">{value || "—"}</span>
      ),
    },
    {
      header: "Empleado (a quien se atribuyó)",
      accessor: "employeeName",
      render: (value, row) => (
        <span className="flex items-center gap-2">
          <span>{value || "—"}</span>
          {row.isCrossAttributed && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
              Cruzada
            </span>
          )}
        </span>
      ),
    },
    {
      header: "Servicios",
      accessor: "serviceCount",
      render: (value) => <span className="tabular-nums">{value}</span>,
    },
    {
      header: "Monto total",
      accessor: "totalAmount",
      render: (value) => (
        <span className="font-semibold tabular-nums text-emerald-300">
          {formatCurrency(value)}
        </span>
      ),
    },
  ];

  const tableData = rows.map((row) => ({
    ...row,
    id: `${row.cashierId}-${row.employeeId}`,
  }));

  return (
    <div className="space-y-4">
      {/* Bloque explicativo */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800">
            <ArrowLeftRight className="h-4 w-4 text-slate-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              ¿Qué es la atribución de servicios?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Cuando un cajero cobra un servicio suelto, debe indicar qué
              empleado lo realizó para asignarle la comisión. Normalmente es el
              mismo cajero, pero a veces cobra para otro compañero.
              <strong className="text-slate-300"> Atribución cruzada</strong>{" "}
              significa que quien cobró y a quien se le pagó la comisión son
              personas distintas. Este reporte sirve para auditar que las
              comisiones se estén asignando correctamente.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-sm text-slate-200">
          <Building2 className="h-4 w-4 text-slate-500" />
          <span className="text-xs font-medium text-slate-400">Sucursal</span>
          <select
            value={branchId ?? ""}
            onChange={(e) => setPickedBranch(e.target.value || null)}
            className="cursor-pointer bg-transparent text-sm focus:outline-none"
          >
            {!branchId && <option value="">Elige una sucursal…</option>}
            {branches.map((b) => (
              <option key={b.id} value={b.id} className="bg-slate-900">
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <p className="flex items-center gap-2 text-xs text-slate-400">
          <span className="inline-block h-3 w-3 rounded-sm border border-amber-500/50 bg-amber-500/20" />
          Fila amarilla: cobró una persona y se le pagó la comisión a otra.
        </p>
      </div>

      {!validRange && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
          El rango de fechas no es válido: “Desde” debe ser anterior o igual a
          “Hasta”.
        </p>
      )}

      {error && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
          {error}
        </p>
      )}

      <DataTable
        data={tableData}
        columns={columns}
        itemsPerPage={10}
        minWidth={620}
        isLoading={isLoading}
        rowClassName={(row) =>
          row.isCrossAttributed
            ? "bg-amber-500/10 shadow-[inset_3px_0_0_0_rgba(245,158,11,0.8)]"
            : ""
        }
        emptyMessage={
          branchId
            ? "No hay servicios atribuidos en este rango."
            : "Elige una sucursal para ver el reporte."
        }
      />

      {rows.length > 0 && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Servicios en total</p>
            <p className="text-lg font-bold tabular-nums text-white">
              {summary.services}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Monto total</p>
            <p className="text-lg font-bold tabular-nums text-white">
              {formatCurrency(summary.total)}
            </p>
          </div>
          <div>
            <p className="text-xs text-amber-300/80">Atribución cruzada</p>
            <p className="text-lg font-bold tabular-nums text-amber-300">
              {formatCurrency(summary.crossTotal)}
              <span className="ml-2 text-xs font-normal text-slate-400">
                ({summary.crossRows} combinaciones)
              </span>
            </p>
          </div>
        </div>
      )}

      <p className="flex items-start gap-2 text-xs text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Solo un ADMIN puede atribuir un servicio suelto a otro empleado; el
        resto de usuarios se auto-atribuye, por lo que esas filas nunca
        aparecen como cruzadas.
      </p>
    </div>
  );
}