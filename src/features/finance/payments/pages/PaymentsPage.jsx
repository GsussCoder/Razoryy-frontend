import { useMemo, useState } from "react";
import { Ban, Eye, Receipt } from "lucide-react";
import { usePermissions } from "../../../../hooks/usePermissions";
import { FEATURES } from "../../../../config/permissions";
import {
  PAYMENT_METHOD_LABELS,
  formatCurrency,
  formatDateTime,
} from "../../../../lib/format";
import DataTable from "../../../../shared/components/ui/DataTable";
import PageHeader from "../../../../shared/components/ui/PageHeader";
import { usePageTour } from "../../../../tours/usePageTour";
import { useBreakpoint } from "../../../../tours/useBreakpoint";
import { createPaymentsTour } from "../../../../tours/steps/paymentsTour";
import { usePayments } from "../hooks/usePayments";
import VoidPaymentModal from "../modals/VoidPaymentModal";
import PaymentDetailModal from "../modals/PaymentDetailModal";

const STATUS_FILTERS = [
  { id: "ALL", label: "Todos" },
  { id: "COMPLETED", label: "Completados" },
  { id: "VOIDED", label: "Anulados" },
];

export default function PaymentsPage() {
  const { can } = usePermissions();
  const canVoid = can(FEATURES.VOID_PAYMENTS);
  const isAdmin = can(FEATURES.VIEW_ALL_PAYMENTS);
  const { data: payments, isLoading, voidPayment, isVoiding } = usePayments();

  const isMobile = useBreakpoint();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentToView, setPaymentToView] = useState(null);
  const [paymentToVoid, setPaymentToVoid] = useState(null);

  usePageTour("payments", () => createPaymentsTour({ isMobile }));

  const rows = useMemo(
    () =>
      [...payments]
        .filter((p) => statusFilter === "ALL" || p.status === statusFilter)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [payments, statusFilter],
  );

  const columns = [
    {
      header: "Fecha",
      accessor: "createdAt",
      render: (value) => formatDateTime(value),
    },
    {
      header: isAdmin ? "Registrado por" : "Mi registro",
      accessor: "userName",
    },
    {
      header: "Monto",
      accessor: "amount",
      render: (value, row) => (
        <span
          className={`tabular-nums ${row.status === "VOIDED" ? "text-slate-500 line-through" : "font-semibold text-white"}`}
        >
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      header: "Método",
      accessor: "paymentType",
      render: (value) => (
        <span className="text-xs font-medium text-slate-300">
          {PAYMENT_METHOD_LABELS[value] || value || "—"}
        </span>
      ),
    },
    {
      header: "Estado",
      accessor: "status",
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
    ...(canVoid
      ? [
          {
            header: "Acciones",
            accessor: "id",
            render: (_, row) =>
              row.status === "VOIDED" ? (
                <span className="text-xs text-slate-500">—</span>
              ) : (
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setPaymentToView(row.id)}
                    title="Ver detalle"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" /> Ver
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentToVoid(row)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
                  >
                    <Ban className="h-3.5 w-3.5" /> Anular
                  </button>
                </div>
              ),
          },
        ]
      : []),
  ];

  return (
    <section id="panel-payments" className="space-y-5">
      <PageHeader
        eyebrow="Finanzas"
        title="Historial de pagos"
        description={
          isAdmin
            ? "Historial de cobros registrados en caja"
            : "Cobros que has registrado"
        }
      />

      <div
        id="payments-status-filters"
        role="tablist"
        aria-label="Filtrar por estado"
        className="inline-flex gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5"
      >
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(filter.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                active
                  ? "text-white shadow-md"
                  : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <DataTable
        id="payments-table"
        data={rows}
        columns={columns}
        itemsPerPage={8}
        minWidth={canVoid ? 860 : 740}
        searchable
        searchPlaceholder="Buscar pagos..."
        searchFields={["userName", "paymentType", "status"]}
        isLoading={isLoading}
        rowClassName={(row) => (row.status === "VOIDED" ? "opacity-60" : "")}
        emptyMessage="No hay pagos registrados."
      />

      <p className="flex items-center gap-2 text-xs text-slate-500">
        <Receipt className="h-3.5 w-3.5 shrink-0" />
        Los pagos anulados se muestran pero no cuentan en los totales.
      </p>

      <PaymentDetailModal
        paymentId={paymentToView}
        onClose={() => setPaymentToView(null)}
      />
      <VoidPaymentModal
        payment={paymentToVoid}
        onClose={() => setPaymentToVoid(null)}
        onConfirm={voidPayment}
        isSubmitting={isVoiding}
      />
    </section>
  );
}
