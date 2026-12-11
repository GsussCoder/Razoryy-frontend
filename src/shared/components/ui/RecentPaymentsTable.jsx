import DataTable from "./DataTable";

const PAYMENT_METHOD_LABELS = { CASH: "Efectivo", TRANSFER: "Transferencia" };

export default function RecentPaymentsTable({ payments = [], limit = 5 }) {
  const recent = [...payments]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);

  const columns = [
    {
      header: "Fecha",
      accessor: "createdAt",
      render: (value) =>
        new Date(value).toLocaleString("es-CO", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }),
    },
    { header: "Quién registro", accessor: "userName" },
    {
      header: "Método de Pago",
      accessor: "paymentType",
      render: (value) => PAYMENT_METHOD_LABELS[value] || value,
    },
    {
      header: "Monto Total",
      accessor: "amount",
      render: (value) => (
        <span className="inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-emerald-300">
          ${Number(value || 0).toLocaleString("es-CO")}
        </span>
      ),
    },
  ];

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/90 p-4 shadow-xl backdrop-blur-xl">
      <h3 className="mb-3 text-sm font-semibold text-slate-300">
        Últimos cobros
      </h3>
      <DataTable
        data={recent}
        columns={columns}
        itemsPerPage={limit}
        minWidth={0}
        emptyMessage="Todavía no hay cobros registrados"
      />
    </div>
  );
}