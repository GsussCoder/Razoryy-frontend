import { Building2, Coins, Info, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import DataTable from "../../../../shared/components/ui/DataTable";
import { useBranding } from "../../../../contexts/BrandingContext";
import { formatCurrency, formatPeriod } from "../../../../lib/format";
import { businessReportsApi } from "../services/businessReportsApi";
import { useReportQuery } from "../hooks/useReportQuery";
import ReportIntro from "./ReportIntro";
import DeltaBadge, { computeDelta } from "./DeltaBadge";

const pct = (value) => `${Number(value).toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`;

/**
 * A1. Resultado por sucursal: ¿cada sucursal gana dinero?
 * Utilidad estimada = ventas − comisiones generadas − gastos operativos (la nómina ya está en las comisiones).
 */
export function BranchResultsTab({ startDate, endDate, enabled = true, refreshKey = 0 }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { data, isLoading, error } = useReportQuery(
    businessReportsApi.getBranchResults,
    { startDate, endDate },
    { enabled, refreshKey },
  );

  const totals = data?.totals;
  const profitDelta = totals ? computeDelta(totals.profit, totals.previousProfit) : null;

  const columns = [
    { header: "Sucursal", accessor: "branchName", render: (v) => <span className="font-medium text-white">{v}</span> },
    { header: "Ventas", accessor: "revenue", render: (v) => <span className="tabular-nums text-emerald-300">{formatCurrency(v)}</span> },
    { header: "Comisiones", accessor: "commissions", render: (v) => <span className="tabular-nums text-amber-300">{formatCurrency(v)}</span> },
    { header: "Gastos operativos", accessor: "operatingExpenses", render: (v) => <span className="tabular-nums text-rose-300">{formatCurrency(v)}</span> },
    {
      header: "Utilidad estimada",
      accessor: "profit",
      render: (v) => <span className={`font-semibold tabular-nums ${v >= 0 ? "text-emerald-300" : "text-rose-300"}`}>{formatCurrency(v)}</span>,
    },
    { header: "Margen", accessor: "marginPct", render: (v) => <span className="tabular-nums text-slate-300">{pct(v)}</span> },
    { header: "Ticket promedio", accessor: "averageTicket", render: (v) => <span className="tabular-nums text-slate-300">{formatCurrency(v)}</span> },
    { header: "Utilidad vs. anterior", accessor: "previousProfit", render: (_, row) => <DeltaBadge current={row.profit} previous={row.previousProfit} /> },
  ];

  return (
    <div className="space-y-4">
      <ReportIntro icon={Building2} title="¿Cuánto gana cada sucursal?">
        La utilidad estimada resta a las ventas las <strong className="text-slate-300">comisiones generadas</strong> por los servicios y los
        <strong className="text-slate-300"> gastos operativos</strong> (suministros, arriendo, servicios…). Los pagos de nómina no se restan
        otra vez porque ya están incluidos en las comisiones. Se compara con el periodo anterior de la misma duración.
      </ReportIntro>

      {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={Wallet} label="Ventas" value={isLoading || !totals ? "…" : formatCurrency(totals.revenue)} subtitle={totals ? `${totals.paymentsCount} cobros · ticket ${formatCurrency(totals.averageTicket)}` : "Cobros completados"} color="emerald" />
        <SummaryCard icon={Coins} label="Comisiones generadas" value={isLoading || !totals ? "…" : formatCurrency(totals.commissions)} subtitle="Lo que ganaron los empleados" color="amber" />
        <SummaryCard icon={TrendingDown} label="Gastos operativos" value={isLoading || !totals ? "…" : formatCurrency(totals.operatingExpenses)} subtitle="Sin contar nómina" color="rose" />
        <SummaryCard
          icon={TrendingUp}
          label="Utilidad estimada"
          value={isLoading || !totals ? "…" : formatCurrency(totals.profit)}
          subtitle={totals ? `Margen ${pct(totals.marginPct)} · ${profitDelta.label} vs. anterior` : "Ventas − comisiones − gastos"}
          accentColor={primaryColor}
        />
      </div>

      <DataTable
        data={(data?.branches ?? []).map((b) => ({ ...b, id: b.branchId }))}
        columns={columns}
        itemsPerPage={8}
        minWidth={980}
        isLoading={isLoading}
        emptyMessage="No hay ventas ni gastos en este período."
      />

      {data && (
        <p className="flex items-start gap-2 text-xs text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Comparado con {formatPeriod(data.previousStartDate, data.previousEndDate)}. En este período se pagó a empleados{" "}
          <span className="font-medium tabular-nums text-slate-300">{formatCurrency(totals?.payrollPaid)}</span>; ese dinero ya está contado dentro de las comisiones.
        </p>
      )}
    </div>
  );
}
