import { Ban, Percent, ShieldAlert, Users, Wallet } from "lucide-react";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import DataTable from "../../../../shared/components/ui/DataTable";
import { PAYMENT_METHOD_LABELS, formatCurrency, formatDateTime } from "../../../../lib/format";
import { businessReportsApi } from "../services/businessReportsApi";
import { useReportQuery } from "../hooks/useReportQuery";
import ReportIntro from "./ReportIntro";

// A partir de este porcentaje de cobros anulados se resalta como advertencia.
const WARNING_RATE_PCT = 5;

const userColumns = (valueLabel) => [
  { header: valueLabel, accessor: "userName", render: (v) => <span className="font-medium text-white">{v}</span> },
  { header: "Cobros", accessor: "count", render: (v) => <span className="tabular-nums">{v}</span> },
  { header: "Monto", accessor: "total", render: (v) => <span className="font-semibold tabular-nums text-rose-300">{formatCurrency(v)}</span> },
];

/** A3. Anulaciones: ¿quién anula, cuánto y por qué? Es la mejor alerta de fraude o de errores de caja. */
export function VoidedPaymentsTab({ startDate, endDate, branchId, enabled = true, refreshKey = 0 }) {
  const { data, isLoading, error } = useReportQuery(
    businessReportsApi.getVoidedPayments,
    { startDate, endDate, branchId: branchId || undefined },
    { enabled, refreshKey },
  );

  const rate = data?.voidRatePct ?? 0;

  const columns = [
    { header: "Anulado el", accessor: "voidedAt", render: (v) => <span className="text-xs text-slate-300">{formatDateTime(v)}</span> },
    { header: "Cobrado el", accessor: "createdAt", render: (v) => <span className="text-xs text-slate-400">{formatDateTime(v)}</span> },
    { header: "Sucursal", accessor: "branchName" },
    { header: "Registró", accessor: "createdByName" },
    { header: "Anuló", accessor: "voidedByName", render: (v) => <span className="font-medium text-white">{v}</span> },
    { header: "Método", accessor: "paymentMethod", render: (v) => PAYMENT_METHOD_LABELS[v] || v },
    { header: "Monto", accessor: "amount", render: (v) => <span className="font-semibold tabular-nums text-rose-300">{formatCurrency(v)}</span> },
    {
      header: "Motivo",
      accessor: "reason",
      render: (v) => (
        <span className="block max-w-56 truncate text-xs text-slate-300" title={v || ""}>
          {v || "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ReportIntro icon={ShieldAlert} title="¿Quién anula cobros y por qué?">
        Lista los pagos anulados en el período con el motivo que se escribió. Sirve para detectar errores frecuentes de caja o
        anulaciones sospechosas. El porcentaje compara los anulados con los cobros creados en el mismo período.
      </ReportIntro>

      {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={Ban} label="Cobros anulados" value={isLoading ? "…" : data?.voidedCount ?? 0} subtitle="En el período" color="rose" />
        <SummaryCard icon={Wallet} label="Monto anulado" value={isLoading ? "…" : formatCurrency(data?.voidedTotal)} subtitle="Dinero que se revirtió" color="rose" />
        <SummaryCard
          icon={Percent}
          label="% sobre los cobros"
          value={isLoading ? "…" : `${rate.toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`}
          subtitle={data ? `${data.totalPaymentsCreated} cobros creados` : "—"}
          color={rate >= WARNING_RATE_PCT ? "amber" : "emerald"}
        />
        <SummaryCard icon={Users} label="Usuarios que anulan" value={isLoading ? "…" : data?.byVoidedBy?.length ?? 0} subtitle="Distintos en el período" color="indigo" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Quién anuló</h3>
          <DataTable data={(data?.byVoidedBy ?? []).map((u) => ({ ...u, id: u.userId }))} columns={userColumns("Usuario")} itemsPerPage={5} minWidth={360} isLoading={isLoading} emptyMessage="Sin anulaciones en este período." />
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Quién había registrado el cobro</h3>
          <DataTable data={(data?.byRegisteredBy ?? []).map((u) => ({ ...u, id: u.userId }))} columns={userColumns("Usuario")} itemsPerPage={5} minWidth={360} isLoading={isLoading} emptyMessage="Sin anulaciones en este período." />
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Detalle de anulaciones</h3>
        <DataTable
          data={(data?.payments ?? []).map((p) => ({ ...p, id: p.paymentId }))}
          columns={columns}
          itemsPerPage={8}
          minWidth={1000}
          isLoading={isLoading}
          emptyMessage="No se anularon cobros en este período."
        />
      </div>
    </div>
  );
}
