import { useMemo, useState } from "react";
import {
  AlertCircle,
  Clock,
  DollarSign,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useBranding } from "../../../../contexts/BrandingContext.jsx";
import { useAuth } from "../../../../contexts/AuthContext.jsx";
import SummaryCard from "../../../../shared/components/ui/SummaryCard.jsx";
import DataTable from "../../../../shared/components/ui/DataTable.jsx";
import { useAppointments } from "../../hooks/useAppointments.js";
import { useAppointmentsSummary } from "../../hooks/useAppointmentsSummary.js";
import { useAppointmentColumns } from "../../hooks/useAppointmentColumns.jsx";
import { AppointmentFilters } from "./AppointmentFilters.jsx";
import { AppointmentDetailModal } from "../../modals/AppointmentDetailModal.jsx";
import { AppointmentActionModal } from "../../modals/AppointmentActionModal.jsx";
import {
  enrichAppointmentRow,
  formatCurrency,
  matchesPeriod,
} from "../../utils/appointmentFormatters";

export function AppointmentsTab() {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { user } = useAuth();
  const { data: rawAppointments = [], isLoading, error, refetch, runAction } = useAppointments();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [periodFilter, setPeriodFilter] = useState("TODAY");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const enrichedAppointments = useMemo(
    () =>
      rawAppointments
        .map(enrichAppointmentRow)
        .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt)),
    [rawAppointments],
  );

  const branches = useMemo(() => {
    const map = new Map();
    enrichedAppointments.forEach((a) => {
      if (a.branchId && a.branchName) map.set(a.branchId, a.branchName);
    });
    return Array.from(map, ([id, name]) => ({ id, name }));
  }, [enrichedAppointments]);

  const scopedAppointments = useMemo(
    () =>
      enrichedAppointments.filter((a) => {
        if (!matchesPeriod(a.startsAt, periodFilter)) return false;
        if (branchFilter !== "ALL" && a.branchId !== branchFilter) return false;
        return true;
      }),
    [enrichedAppointments, periodFilter, branchFilter],
  );

  const summary = useAppointmentsSummary(scopedAppointments);

  const tableData = useMemo(() => {
    if (statusFilter === "ALL") return scopedAppointments;
    return scopedAppointments.filter((a) => a._statusKey === statusFilter);
  }, [scopedAppointments, statusFilter]);

  const requestAction = (type, appointment) => {
    setSelectedAppointment(null);
    setPendingAction({ type, appointment });
  };

  const handleConfirmAction = async (paymentType) => {
    if (!pendingAction) return;
    setIsSubmitting(true);
    try {
      await runAction(pendingAction.type, pendingAction.appointment.id, paymentType);
      setPendingAction(null);
    } catch {
      // toast del hook
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = useAppointmentColumns({
    primaryColor,
    role: user?.role,
    onView: setSelectedAppointment,
    onAction: requestAction,
  });

  return (
    <div className="space-y-6">
      <div id="appointments-summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={TrendingUp}
          label="Ingresos finalizados"
          value={formatCurrency(summary.confirmedRevenue)}
          subtitle={`${summary.counts.FINISHED} cita${summary.counts.FINISHED === 1 ? "" : "s"} completada${summary.counts.FINISHED === 1 ? "" : "s"}`}
          color="emerald"
        />
        <SummaryCard
          icon={Clock}
          label="Por cobrar (abiertas)"
          value={formatCurrency(summary.pendingRevenue)}
          subtitle={`${summary.openCount} cita${summary.openCount === 1 ? "" : "s"} abierta${summary.openCount === 1 ? "" : "s"}`}
          color="amber"
        />
        <SummaryCard
          icon={TrendingDown}
          label="Ingresos cancelados"
          value={formatCurrency(summary.lostRevenue)}
          subtitle={`${summary.counts.CANCELLED} cita${summary.counts.CANCELLED === 1 ? "" : "s"} cancelada${summary.counts.CANCELLED === 1 ? "" : "s"}`}
          color="rose"
        />
        <SummaryCard
          icon={DollarSign}
          label="Ticket promedio"
          value={formatCurrency(summary.averageTicket)}
          subtitle={
            summary.counts.FINISHED + summary.counts.CANCELLED > 0
              ? `${summary.completionRate}% tasa de finalización`
              : `${summary.counts.ALL} cita${summary.counts.ALL === 1 ? "" : "s"} en el periodo`
          }
          accentColor={primaryColor}
        />
      </div>

      <AppointmentFilters
        id="appointments-filters"
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        counts={summary.counts}
        periodFilter={periodFilter}
        onPeriodChange={setPeriodFilter}
        branchFilter={branchFilter}
        onBranchChange={setBranchFilter}
        branches={branches}
        primaryColor={primaryColor}
      />

      {error && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={refetch}
            className="cursor-pointer rounded-xl border border-rose-400/30 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/30"
          >
            Reintentar
          </button>
        </div>
      )}

      <DataTable
        id="appointments-data-table"
        data={tableData}
        columns={columns}
        itemsPerPage={8}
        minWidth={920}
        isLoading={isLoading}
        searchable={true}
        searchPlaceholder="Buscar por cliente, teléfono, servicio, empleado o sede..."
        searchFields={[
          "_customerFullName",
          "customerEmail",
          "customerNumber",
          "_servicesText",
          "employeeName",
          "branchName",
        ]}
        actions={
          <button
            type="button"
            onClick={refetch}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800/80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>
        }
        emptyMessage={
          isLoading
            ? "Cargando citas..."
            : "No hay citas registradas para los filtros seleccionados"
        }
      />

      <AppointmentDetailModal
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
        onRequestAction={requestAction}
      />

      <AppointmentActionModal
        action={pendingAction}
        isSubmitting={isSubmitting}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}