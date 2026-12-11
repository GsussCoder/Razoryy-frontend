import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Banknote, Coins, Users, Wallet } from "lucide-react";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import DataTable from "../../../../shared/components/ui/DataTable";
import { useBranding } from "../../../../contexts/BrandingContext";
import { formatCurrency } from "../../../../lib/format";
import { usePayrolls } from "../../payroll/hooks/usePayrolls";
import ReportIntro from "./ReportIntro";

/**
 * A4. Nómina: lo que se le debe al personal. Se arma con las liquidaciones que ya existen
 * (las que se cruzan con el rango de fechas), agrupadas por empleado.
 */
export function PayrollSummaryTab({ startDate, endDate, refreshKey = 0 }) {
  const navigate = useNavigate();
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { data, isLoading, error, refetch } = usePayrolls();

  // El botón de recarga de la página vuelve a pedir las liquidaciones (se ignora la primera ejecución).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    refetch();
  }, [refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const { rows, totals } = useMemo(() => {
    const inRange = data.filter((p) => p.periodStart <= endDate && p.periodEnd >= startDate);
    const byEmployee = new Map();
    inRange.forEach((p) => {
      const current = byEmployee.get(p.employeeId) ?? { id: p.employeeId, employeeName: p.employeeName, payrolls: 0, earned: 0, paid: 0, balance: 0 };
      current.payrolls += 1;
      current.earned += p.totalEarned;
      current.paid += p.totalPaid;
      current.balance += p.balance;
      byEmployee.set(p.employeeId, current);
    });
    const list = [...byEmployee.values()].sort((a, b) => b.balance - a.balance);
    return {
      rows: list,
      totals: {
        employees: list.length,
        earned: list.reduce((s, r) => s + r.earned, 0),
        paid: list.reduce((s, r) => s + r.paid, 0),
        balance: list.reduce((s, r) => s + r.balance, 0),
      },
    };
  }, [data, startDate, endDate]);

  const columns = [
    { header: "Empleado", accessor: "employeeName", render: (v) => <span className="font-medium text-white">{v}</span> },
    { header: "Liquidaciones", accessor: "payrolls", render: (v) => <span className="tabular-nums">{v}</span> },
    { header: "Liquidado", accessor: "earned", render: (v) => <span className="tabular-nums">{formatCurrency(v)}</span> },
    { header: "Pagado", accessor: "paid", render: (v) => <span className="tabular-nums text-emerald-300">{formatCurrency(v)}</span> },
    {
      header: "Pendiente",
      accessor: "balance",
      render: (v) => (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
          v > 0 ? "border-amber-500/30 bg-amber-500/10 text-amber-300" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
        }`}>
          <span className={`h-1.5 w-1.5 rounded-full ${v > 0 ? "bg-amber-400" : "bg-emerald-400"}`} />
          {v > 0 ? formatCurrency(v) : "Al día"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ReportIntro icon={Coins} title="¿Cuánto se le debe al personal?">
        Resume las liquidaciones que se cruzan con el rango elegido: lo liquidado, lo ya pagado y lo que sigue pendiente por empleado.
        Las comisiones de servicios que todavía no están en ninguna liquidación no aparecen aquí.
      </ReportIntro>

      {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={Users} label="Empleados" value={isLoading ? "…" : totals.employees} subtitle="Con liquidaciones en el período" color="indigo" />
        <SummaryCard icon={Wallet} label="Liquidado" value={isLoading ? "…" : formatCurrency(totals.earned)} subtitle="Comisiones congeladas" color="cyan" />
        <SummaryCard icon={Banknote} label="Pagado" value={isLoading ? "…" : formatCurrency(totals.paid)} subtitle="Ya entregado" color="emerald" />
        <SummaryCard icon={Coins} label="Pendiente" value={isLoading ? "…" : formatCurrency(totals.balance)} subtitle="Deuda con el personal" accentColor={primaryColor} />
      </div>

      <DataTable data={rows} columns={columns} itemsPerPage={8} minWidth={720} isLoading={isLoading} searchable searchPlaceholder="Buscar empleado..." searchFields={["employeeName"]} emptyMessage="No hay liquidaciones en este período." />

      <button
        type="button"
        onClick={() => navigate("/payroll")}
        className="cursor-pointer text-xs font-medium text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline"
      >
        Ir a Liquidaciones para generar o pagar →
      </button>
    </div>
  );
}
