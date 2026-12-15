import { useMemo, useState } from "react";
import { Coins, Eye, Receipt, Scissors, Wallet } from "lucide-react";
import {
  PAYMENT_METHOD_LABELS,
  formatCurrency,
  formatDateTime,
} from "../../../../lib/format";
import DataTable from "../../../../shared/components/ui/DataTable";
import PageHeader from "../../../../shared/components/ui/PageHeader";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import { usePageTour } from "../../../../tours/usePageTour";
import { useBreakpoint } from "../../../../tours/useBreakpoint";
import { createMyPaymentsTour } from "../../../../tours/steps/myPaymentsTour";
import { useMyServices } from "../hooks/useMyServices";
import PaymentDetailModal from "../modals/PaymentDetailModal";

const SOURCE_FILTERS = [
  { id: "ALL", label: "Todos" },
  { id: "APPOINTMENT", label: "Citas" },
  { id: "SERVICE", label: "Servicios sueltos" },
];

const SOURCE_BADGE = {
  APPOINTMENT: {
    label: "Cita",
    className: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  },
  WALK_IN: {
    label: "Servicio suelto",
    className: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  },
};

/**
 * "Mis servicios": todos los servicios que realizó el empleado (de citas y sueltos), con su comisión.
 * Los anulados se muestran (tachados) pero no cuentan en los totales.
 */
export default function MyPaymentsPage() {
  const isMobile = useBreakpoint();
  usePageTour("my-payments", () => createMyPaymentsTour({ isMobile }));

  const { data: records, isLoading } = useMyServices();
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [paymentToView, setPaymentToView] = useState(null);

  const rows = useMemo(
    () =>
      [...records]
        .filter((r) => sourceFilter === "ALL" || r.source === sourceFilter)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [records, sourceFilter],
  );

  const totals = useMemo(() => {
    const active = rows.filter((r) => r.paymentStatus !== "VOIDED");
    return {
      count: active.length,
      amount: active.reduce((sum, r) => sum + r.amount, 0),
      payout: active.reduce((sum, r) => sum + r.payoutAmount, 0),
    };
  }, [rows]);

  const columns = [
    {
      header: "Fecha",
      accessor: "createdAt",
      render: (value) => formatDateTime(value),
    },
    {
      header: "Tipo",
      accessor: "source",
      render: (value) => {
        const badge = SOURCE_BADGE[value] || SOURCE_BADGE.WALK_IN;
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
          >
            {badge.label}
          </span>
        );
      },
    },
    {
      header: "Servicio",
      accessor: "description",
      render: (value, row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-white">{value || "—"}</p>
          {row.customerName && (
            <p className="truncate text-xs text-slate-400">
              Cliente: {row.customerName}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Valor",
      accessor: "amount",
      render: (value, row) => (
        <span
          className={`tabular-nums ${row.paymentStatus === "VOIDED" ? "text-slate-500 line-through" : "text-white"}`}
        >
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      header: "Mi comisión",
      accessor: "payoutAmount",
      render: (value, row) => (
        <span
          className={`tabular-nums ${row.paymentStatus === "VOIDED" ? "text-slate-500 line-through" : "font-semibold text-emerald-400"}`}
        >
          {formatCurrency(value)}
          <span className="ml-1.5 text-xs font-normal text-slate-500">
            ({row.payoutRate}%)
          </span>
        </span>
      ),
    },
    {
      header: "Método",
      accessor: "paymentMethod",
      render: (value) => PAYMENT_METHOD_LABELS[value] || value || "—",
    },
    {
      header: "Estado",
      accessor: "paymentStatus",
      render: (value) =>
        value === "VOIDED" ? (
          <span className="inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-medium text-rose-300">
            Anulado
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
            Completado
          </span>
        ),
    },
    {
      header: "Acciones",
      accessor: "id",
      render: (_, row) => (
        <button
          type="button"
          onClick={() => setPaymentToView(row.id)}
          title="Ver detalle"
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
        >
          <Eye className="h-3.5 w-3.5" />
          Ver
        </button>
      ),
    },
  ];

  return (
    <section id="panel-my-payments" className="space-y-5">
      <PageHeader
        className="mb-1"
        eyebrow="Mi trabajo"
        title="Mi historial de pagos"
        description="Todos los servicios que has realizado, de citas y sueltos, con tu comisión."
      />

      <div id="my-payments-kpi-grid" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Scissors}
          label="Servicios realizados"
          value={totals.count}
          subtitle="Sin contar anulados"
          color="indigo"
        />
        <SummaryCard
          icon={Wallet}
          label="Total facturado"
          value={formatCurrency(totals.amount)}
          subtitle="Valor de tus servicios"
          color="cyan"
        />
        <SummaryCard
          icon={Coins}
          label="Mi comisión"
          value={formatCurrency(totals.payout)}
          subtitle="Lo que te corresponde"
          color="emerald"
        />
      </div>

      <div
        id="my-payments-source-filters"
        role="tablist"
        aria-label="Filtrar por tipo"
        className="inline-flex gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5"
      >
        {SOURCE_FILTERS.map((filter) => {
          const active = sourceFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSourceFilter(filter.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <DataTable
        id="my-payments-table"
        data={rows}
        columns={columns}
        itemsPerPage={8}
        minWidth={860}
        searchable
        searchPlaceholder="Buscar servicio o cliente..."
        searchFields={["description", "customerName", "source"]}
        isLoading={isLoading}
        rowClassName={(row) =>
          row.paymentStatus === "VOIDED" ? "opacity-60" : ""
        }
        emptyMessage="Todavía no hay servicios registrados a tu nombre."
      />

      <PaymentDetailModal
        paymentId={paymentToView}
        onClose={() => setPaymentToView(null)}
      />

      <p className="flex items-center gap-2 text-xs text-slate-500">
        <Receipt className="h-3.5 w-3.5 shrink-0" />
        Las citas se muestran en una sola fila con todos sus servicios. Los
        anulados no cuentan en los totales.
      </p>
    </section>
  );
}
