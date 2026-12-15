import { useMemo, useState } from "react";
import { Banknote, Coins, Plus, Trash2, Users } from "lucide-react";
import {
  formatCurrency,
  formatDateTime,
  formatPeriod,
} from "../../../../lib/format";
import DataTable from "../../../../shared/components/ui/DataTable";
import Modal from "../../../../shared/components/ui/Modal";
import PageHeader from "../../../../shared/components/ui/PageHeader";
import PrimaryButton from "../../../../shared/components/ui/PrimaryButton";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import PayrollStatusBadge from "../components/PayrollStatusBadge";
import { usePayrolls } from "../hooks/usePayrolls";
import CreatePayrollModal from "../modals/CreatePayrollModal";
import PayPayrollModal from "../modals/PayPayrollModal";
import { useBranding } from "../../../../contexts/BrandingContext";
import { usePageTour } from "../../../../tours/usePageTour";
import { useBreakpoint } from "../../../../tours/useBreakpoint";
import { createPayrollTour } from "../../../../tours/steps/payrollTour";

const FILTERS = [
  { id: "PENDING", label: "Pendientes" },
  { id: "PAID", label: "Pagadas" },
  { id: "ALL", label: "Todas" },
];

export default function PayrollPage() {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { data, isLoading, error, refetch, createPayroll, deletePayroll } =
    usePayrolls();

  const [filter, setFilter] = useState("PENDING");
  const [showCreate, setShowCreate] = useState(false);
  const [payTarget, setPayTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const isMobile = useBreakpoint();

  usePageTour("payroll", () => createPayrollTour({ isMobile }));

  const rows = useMemo(
    () =>
      data
        .filter((p) => filter === "ALL" || p.status === filter)
        .sort((a, b) => (b.periodEnd || "").localeCompare(a.periodEnd || "")),
    [data, filter],
  );

  const totals = useMemo(() => {
    const pending = data.filter((p) => p.status === "PENDING");
    return {
      pendingCount: pending.length,
      pendingBalance: pending.reduce((sum, p) => sum + p.balance, 0),
      paid: data.reduce((sum, p) => sum + p.totalPaid, 0),
    };
  }, [data]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deletePayroll(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // el hook ya mostró el error
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      header: "Empleado",
      accessor: "employeeName",
      render: (value) => (
        <span className="font-medium text-white">{value || "—"}</span>
      ),
    },
    {
      header: "Periodo",
      accessor: "periodStart",
      render: (_, row) => formatPeriod(row.periodStart, row.periodEnd),
    },
    {
      header: "Ganado",
      accessor: "totalEarned",
      render: (value) => (
        <span className="tabular-nums">{formatCurrency(value)}</span>
      ),
    },
    {
      header: "Pagado",
      accessor: "totalPaid",
      render: (value) => (
        <span className="tabular-nums text-emerald-300">
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      header: "Saldo",
      accessor: "balance",
      render: (value) => (
        <span
          className={`font-semibold tabular-nums ${value > 0 ? "text-amber-300" : "text-slate-400"}`}
        >
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      header: "Estado",
      accessor: "status",
      render: (value, row) => (
        <div className="space-y-0.5">
          <PayrollStatusBadge status={value} />
          {value === "PAID" && row.paidAt && (
            <p className="text-[11px] text-slate-500">
              {formatDateTime(row.paidAt)}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Acciones",
      accessor: "id",
      render: (_, row) => (
        <div className="flex flex-wrap gap-2">
          {row.status === "PENDING" && (
            <button
              type="button"
              onClick={() => setPayTarget(row)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
            >
              <Banknote className="h-3.5 w-3.5" />
              Pagar
            </button>
          )}
          {row.totalPaid <= 0 && (
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div id="panel-payroll" className="space-y-5">
      <PageHeader
        className="mb-1"
        eyebrow="Finanzas"
        title="Liquidaciones de nómina"
        description="Genera la liquidación de las comisiones de cada empleado y regístrale los pagos."
        action={
          <PrimaryButton id="payroll-create" icon={Plus} onClick={() => setShowCreate(true)}>
            Nueva liquidación
          </PrimaryButton>
        }
      />

      <div id="payroll-summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Users}
          label="Pendientes"
          value={totals.pendingCount}
          subtitle="Liquidaciones por pagar"
          color="amber"
        />
        <SummaryCard
          icon={Coins}
          label="Saldo por pagar"
          value={formatCurrency(totals.pendingBalance)}
          subtitle="Suma de saldos pendientes"
          color="rose"
        />
        <SummaryCard
          icon={Banknote}
          label="Total pagado"
          value={formatCurrency(totals.paid)}
          subtitle="Pagos a empleados registrados"
          color="emerald"
        />
      </div>

      <div
        id="payroll-filters"
        role="tablist"
        aria-label="Filtrar por estado"
        className="inline-flex gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5"
      >
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(item.id)}
              style={active ? { backgroundColor: primaryColor } : undefined}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                active
                  ? "text-white shadow-md"
                  : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {error && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </p>
      )}

      <div id="payroll-table">
        <DataTable
          data={rows}
          columns={columns}
          itemsPerPage={8}
          minWidth={860}
          searchable
          searchPlaceholder="Buscar por empleado..."
          searchFields={["employeeName"]}
          isLoading={isLoading}
          emptyMessage={
            filter === "PENDING"
              ? "No hay liquidaciones pendientes."
              : "No hay liquidaciones para mostrar."
          }
        />
      </div>

      <CreatePayrollModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={createPayroll}
        payrolls={data}
      />
      <PayPayrollModal
        payroll={payTarget}
        onClose={() => setPayTarget(null)}
        onPaid={refetch}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title="Eliminar liquidación"
        size="sm"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Se eliminará la liquidación de{" "}
              <span className="font-semibold text-white">
                {deleteTarget.employeeName}
              </span>{" "}
              ({formatPeriod(deleteTarget.periodStart, deleteTarget.periodEnd)}
              ). Podrás generarla de nuevo para recalcular las comisiones.
            </p>
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50 sm:flex-1"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="w-full cursor-pointer rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50 sm:flex-1"
              >
                Eliminar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
