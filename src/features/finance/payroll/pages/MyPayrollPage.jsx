import { useMemo } from "react";
import { Banknote, Coins, Wallet } from "lucide-react";
import { formatCurrency, formatDateTime, formatPeriod } from "../../../../lib/format";
import DataTable from "../../../../shared/components/ui/DataTable";
import PageHeader from "../../../../shared/components/ui/PageHeader";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import PayrollStatusBadge from "../components/PayrollStatusBadge";
import { useMyPayrolls } from "../hooks/useMyPayrolls";
import { usePageTour } from "../../../../tours/usePageTour";
import { useBreakpoint } from "../../../../tours/useBreakpoint";
import { createMyPayrollTour } from "../../../../tours/steps/myPayrollTour";

export default function MyPayrollPage() {
  const { data, isLoading, error } = useMyPayrolls();
  const isMobile = useBreakpoint();

  usePageTour("my-payroll", () => createMyPayrollTour({ isMobile }));

  const rows = useMemo(() => [...data].sort((a, b) => (b.periodEnd || "").localeCompare(a.periodEnd || "")), [data]);
  const totals = useMemo(
    () => ({
      earned: data.reduce((sum, p) => sum + p.totalEarned, 0),
      paid: data.reduce((sum, p) => sum + p.totalPaid, 0),
      balance: data.reduce((sum, p) => sum + p.balance, 0),
    }),
    [data],
  );

  const columns = [
    { header: "Periodo", accessor: "periodStart", render: (_, row) => formatPeriod(row.periodStart, row.periodEnd) },
    { header: "Ganado", accessor: "totalEarned", render: (value) => <span className="tabular-nums">{formatCurrency(value)}</span> },
    { header: "Pagado", accessor: "totalPaid", render: (value) => <span className="tabular-nums text-emerald-400">{formatCurrency(value)}</span> },
    {
      header: "Por recibir",
      accessor: "balance",
      render: (value) => <span className={`font-semibold tabular-nums ${value > 0 ? "text-amber-300" : "text-slate-400"}`}>{formatCurrency(value)}</span>,
    },
    { header: "Estado", accessor: "status", render: (value) => <PayrollStatusBadge status={value} /> },
    { header: "Pagada el", accessor: "paidAt", render: (value) => (value ? formatDateTime(value) : "—") },
  ];

  return (
    <section id="panel-my-payroll" className="space-y-5">
      <PageHeader
        className="mb-1"
        eyebrow="Mi trabajo"
        title="Mis liquidaciones"
        description="Resumen de tus comisiones liquidadas y lo que ya te han pagado."
      />
      <div id="my-payroll-summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard icon={Coins} label="Total liquidado" value={formatCurrency(totals.earned)} subtitle="Comisiones liquidadas" color="indigo" />
        <SummaryCard icon={Banknote} label="Ya recibido" value={formatCurrency(totals.paid)} subtitle="Pagos que te han hecho" color="emerald" />
        <SummaryCard icon={Wallet} label="Por recibir" value={formatCurrency(totals.balance)} subtitle="Saldo pendiente de pago" color="amber" />
      </div>
      {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
      <div id="my-payroll-table">
        <DataTable
          data={rows}
          columns={columns}
          itemsPerPage={8}
          minWidth={720}
          isLoading={isLoading}
          emptyMessage="Todavía no tienes liquidaciones."
        />
      </div>
    </section>
  );
}