import DataTable from "../../../../shared/components/ui/DataTable";
import { formatCurrency } from "../../../../lib/format";

export function BarbersTab({ barbers, isLoading }) {
  // 🔥 LA CLAVE: Garantizar que siempre pasamos un array a DataTable
  const barbersArray = Array.isArray(barbers)
    ? barbers
    : barbers?.barbers || [];

  const columns = [
    {
      header: "Empleado",
      accessor: "userName",
      render: (v, row) => {
        const name = v || row.barberName || "Sin asignar";
        return <span className="text-sm font-medium text-white">{name}</span>;
      },
    },
    {
      header: "Servicios realizados",
      accessor: "completedServices",
      render: (v, row) => {
        const count = v ?? row.ticketsCount ?? 0;
        return (
          <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
            {count} servicios
          </span>
        );
      },
    },
    {
      header: "Comisión / Pago",
      accessor: "payoutAmount",
      render: (v) => (
        <span className="text-sm font-medium tabular-nums text-slate-200">
          {formatCurrency(v)}
        </span>
      ),
    },
    {
      header: "Total Generado",
      accessor: "revenueGenerated",
      render: (v) => (
        <span className="text-sm font-semibold tabular-nums text-emerald-300">
          {formatCurrency(v)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      data={barbersArray}
      columns={columns}
      isLoading={isLoading}
      itemsPerPage={8}
      emptyMessage="No hay datos de barberos para este periodo."
    />
  );
}