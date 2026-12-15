import { useMemo, useState } from "react";
import { Eye, Loader2 } from "lucide-react";
import { usePermissions } from "../../../../hooks/usePermissions";
import { FEATURES } from "../../../../config/permissions";
import { useBranch } from "../../../../contexts/BranchContext";
import { formatCurrency, formatDateTime } from "../../../../lib/format";
import PageHeader from "../../../../shared/components/ui/PageHeader";
import DataTable from "../../../../shared/components/ui/DataTable";
import BranchSelector from "../../../../shared/components/ui/BranchSelector";
import { usePageTour } from "../../../../tours/usePageTour";
import { useBreakpoint } from "../../../../tours/useBreakpoint";
import { createBoxesTour } from "../../../../tours/steps/boxesTour";
import { useReports } from "../../reports/hooks/useReports";
import BoxDetailsModal from "../../reports/modals/BoxDetailModal";
import { useBoxes } from "../hooks/useBoxes";
import { useLiveStats } from "../hooks/useLiveStats";
import CashBoxStatusBanner from "../components/CashBoxStatusBanner";
import {
  AppointmentCounters,
  CashStatsCards,
  EMPTY_LIVE_STATS,
} from "../components/LiveStatsCards";
import OpenBoxModal from "../modals/OpenBoxModal";
import CloseBoxModal from "../modals/CloseBoxModal";

// Componente local para el badge de estado
function StatusBadge({ status }) {
  const isOpen = status === "OPEN";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        isOpen
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-slate-700/70 bg-slate-800/60 text-slate-400"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-emerald-400" : "bg-slate-500"}`}
      />
      {isOpen ? "Abierta" : "Cerrada"}
    </span>
  );
}

function VarianceCell({ value }) {
  if (value === null || value === undefined)
    return <span className="text-slate-500">—</span>;
  if (Math.abs(value) < 0.005)
    return <span className="font-medium text-emerald-300">Cuadrada</span>;
  return (
    <span
      className={`font-semibold tabular-nums ${value > 0 ? "text-sky-400" : "text-rose-400"}`}
    >
      {value > 0 ? "+" : "−"}
      {formatCurrency(Math.abs(value))}
    </span>
  );
}

export default function BoxesPage() {
  const { can } = usePermissions();
  const canOperate = can(FEATURES.OPERATE_CASH_BOX);
  const { branchId, branch, branches } = useBranch();
  const {
    data: boxes,
    isLoading,
    refetch,
    openBox,
    closeBox,
    isOpening,
    isClosing,
  } = useBoxes();
  const live = useLiveStats(branchId);
  const { boxReport, isLoadingBox, boxError, fetchBoxReport } = useReports();
  const isMobile = useBreakpoint();

  const [selectedBox, setSelectedBox] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showOpen, setShowOpen] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const [branchFilter, setBranchFilter] = useState("ALL");

  usePageTour("boxes", () => createBoxesTour({ isMobile, canOperate }));

  const rows = useMemo(
    () =>
      boxes
        .filter(
          (box) => branchFilter === "ALL" || box.branchId === branchFilter,
        )
        .sort((a, b) => new Date(b.openedAt) - new Date(a.openedAt)),
    [boxes, branchFilter],
  );

  const handleOpen = async (openingCash) => {
    await openBox({ branchId, openingCash });
    live.refetch();
  };

  const handleClose = async (boxId, countedCash) => {
    await closeBox(boxId, countedCash);
    live.refetch();
  };

  const handleViewDetails = (box) => {
    setSelectedBox(box);
    fetchBoxReport(box.id);
    setShowDetail(true);
  };

  const columns = [
    {
      header: "Apertura",
      accessor: "openedAt",
      render: (value) => formatDateTime(value),
    },
    {
      header: "Sucursal",
      accessor: "branchName",
      render: (value) => value || "—",
    },
    { header: "Abierta por", accessor: "openedByUser" },
    {
      header: "Estado",
      accessor: "status",
      render: (value) => <StatusBadge status={value} />,
    },
    {
      header: "Efectivo inicial",
      accessor: "openingCash",
      render: (value) => formatCurrency(value),
    },
    {
      header: "Total cobrado",
      accessor: "total",
      render: (value) =>
        value === null ? (
          <span className="text-slate-500">—</span>
        ) : (
          <span className="font-medium tabular-nums text-slate-200">
            {formatCurrency(value)}
          </span>
        ),
    },
    {
      header: "Diferencia",
      accessor: "variance",
      render: (value) => <VarianceCell value={value} />,
    },
    {
      header: "Cierre",
      accessor: "closedAt",
      render: (value) => (value ? formatDateTime(value) : "—"),
    },
    {
      header: "Acciones",
      accessor: "id",
      render: (id, row) => (
        <button
          type="button"
          onClick={() => handleViewDetails(row)}
          disabled={isLoadingBox && selectedBox?.id === id}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700/50 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-50"
        >
          {isLoadingBox && selectedBox?.id === id ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
          Ver detalles
        </button>
      ),
    },
  ];

  return (
    <div id="panel-boxes" className="space-y-6">
      <PageHeader
        eyebrow="Operaciones"
        title="Arqueo de caja"
        description="Apertura, cierre y arqueo de caja por sucursal"
        action={<BranchSelector />}
      />

      <div id="cash-box-banner">
        <CashBoxStatusBanner
          stats={live.stats}
          isReady={live.isReady || !branchId}
          canOperate={canOperate && Boolean(branchId)}
          onOpen={() => setShowOpen(true)}
          onClose={() => setShowClose(true)}
          error={live.error}
          updatedAt={live.updatedAt}
          isRefreshing={live.isRefreshing}
          onRefresh={live.refetch}
        />
      </div>

      {(live.stats || live.isReady) && (
        <>
          <CashStatsCards stats={live.stats ?? EMPTY_LIVE_STATS} />
          <AppointmentCounters
            reserved={(live.stats ?? EMPTY_LIVE_STATS).appointmentsReserved}
            finished={(live.stats ?? EMPTY_LIVE_STATS).appointmentsFinished}
            cancelled={(live.stats ?? EMPTY_LIVE_STATS).appointmentsCancelled}
          />
        </>
      )}

      <div id="boxes-history-table">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            Historial de cajas
          </h3>
          {branches.length > 1 && (
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              aria-label="Filtrar por sucursal"
              className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-sm text-slate-200 focus:outline-none"
            >
              <option value="ALL" className="bg-slate-900">
                Todas las sucursales
              </option>
              {branches.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-900">
                  {b.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <DataTable
          data={rows}
          columns={columns}
          itemsPerPage={8}
          minWidth={980}
          searchable
          searchPlaceholder="Buscar por usuario o sucursal..."
          searchFields={["openedByUser", "closedByUser", "branchName"]}
          isLoading={isLoading}
          emptyMessage="Todavía no hay cajas registradas"
        />
      </div>

      <OpenBoxModal
        isOpen={showOpen}
        onClose={() => setShowOpen(false)}
        onConfirm={handleOpen}
        branchName={branch?.name}
        isSubmitting={isOpening}
      />
      <CloseBoxModal
        isOpen={showClose}
        onClose={() => setShowClose(false)}
        onConfirm={handleClose}
        stats={live.stats}
        isSubmitting={isClosing}
      />
      <BoxDetailsModal
        isOpen={showDetail}
        onClose={() => setShowDetail(false)}
        isLoadingBox={isLoadingBox}
        boxError={boxError}
        boxReport={boxReport}
      />
    </div>
  );
}
