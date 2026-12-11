import { useState } from "react";
import { AlertTriangle, Eye, Loader2, Scale, ShieldCheck } from "lucide-react";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import DataTable from "../../../../shared/components/ui/DataTable";
import { useBranding } from "../../../../contexts/BrandingContext";
import { formatCurrency, formatDateTime } from "../../../../lib/format";
import BoxDetailsModal from "../modals/BoxDetailModal";
import { reportsApi } from "../services/reportsApi";
import { businessReportsApi } from "../services/businessReportsApi";
import { useReportQuery } from "../hooks/useReportQuery";
import ReportIntro from "./ReportIntro";

// Un cajero se marca para revisión si en la mitad o más de sus cierres hubo diferencia (y al menos 2 cierres con diferencia).
const REVIEW_MIN_DIFFERENCES = 2;
const REVIEW_RATIO = 0.5;

export function VariancePill({ value }) {
  if (Math.abs(value) < 0.005) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Cuadrada
      </span>
    );
  }
  const surplus = value > 0;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
        surplus ? "border-sky-500/30 bg-sky-500/10 text-sky-300" : "border-rose-500/30 bg-rose-500/10 text-rose-300"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${surplus ? "bg-sky-400" : "bg-rose-400"}`} />
      {surplus ? "Sobrante " : "Faltante "}
      {formatCurrency(Math.abs(value))}
    </span>
  );
}

/** A2. Control de cajas: ¿cuadran los cierres? ¿quién descuadra seguido? */
export function CashControlTab({ startDate, endDate, branchId, enabled = true, refreshKey = 0 }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { data, isLoading, error } = useReportQuery(
    businessReportsApi.getCashControl,
    { startDate, endDate, branchId: branchId || undefined },
    { enabled, refreshKey },
  );

  // Detalle de una caja (reutiliza el reporte y el modal que ya existen).
  const [selectedId, setSelectedId] = useState(null);
  const [report, setReport] = useState(null);
  const [reportError, setReportError] = useState("");
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const openDetails = async (row) => {
    setSelectedId(row.cashSessionId);
    setModalOpen(true);
    setIsLoadingReport(true);
    setReportError("");
    setReport(null);
    try {
      setReport(await reportsApi.getBoxReport(row.cashSessionId));
    } catch (err) {
      setReportError(err.message || "No se pudo cargar el detalle de la caja.");
    } finally {
      setIsLoadingReport(false);
    }
  };

  const total = data?.sessionsCount ?? 0;
  const withDiff = data?.sessionsWithDifference ?? 0;

  const cashierColumns = [
    {
      header: "Cajero (quien cerró)",
      accessor: "userName",
      render: (v, row) => {
        const review = row.sessionsWithDifference >= REVIEW_MIN_DIFFERENCES && row.sessionsWithDifference / row.sessions >= REVIEW_RATIO;
        return (
          <span className="flex items-center gap-2">
            <span className="font-medium text-white">{v}</span>
            {review && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Revisar
              </span>
            )}
          </span>
        );
      },
    },
    { header: "Cierres", accessor: "sessions", render: (v) => <span className="tabular-nums">{v}</span> },
    { header: "Con diferencia", accessor: "sessionsWithDifference", render: (v) => <span className="tabular-nums">{v}</span> },
    { header: "Sobrante", accessor: "surplus", render: (v) => <span className="tabular-nums text-sky-300">{formatCurrency(v)}</span> },
    { header: "Faltante", accessor: "shortage", render: (v) => <span className="tabular-nums text-rose-300">{formatCurrency(v)}</span> },
    {
      header: "Neto",
      accessor: "netVariance",
      render: (v) => <span className={`font-semibold tabular-nums ${v >= 0 ? "text-slate-200" : "text-rose-300"}`}>{formatCurrency(v)}</span>,
    },
  ];

  const sessionColumns = [
    { header: "Cierre", accessor: "closedAt", render: (v) => <span className="text-xs text-slate-300">{formatDateTime(v)}</span> },
    { header: "Sucursal", accessor: "branchName" },
    { header: "Cerró", accessor: "closedByName", render: (v) => <span className="font-medium text-white">{v}</span> },
    { header: "Esperado", accessor: "expectedCash", render: (v) => <span className="tabular-nums">{formatCurrency(v)}</span> },
    { header: "Contado", accessor: "countedCash", render: (v) => <span className="tabular-nums">{formatCurrency(v)}</span> },
    { header: "Diferencia", accessor: "variance", render: (v) => <VariancePill value={v} /> },
    { header: "Total cobrado", accessor: "total", render: (v) => <span className="tabular-nums text-emerald-300">{formatCurrency(v)}</span> },
    {
      header: "Detalle",
      accessor: "cashSessionId",
      render: (id, row) => (
        <button
          type="button"
          onClick={() => openDetails(row)}
          disabled={isLoadingReport && selectedId === id}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50"
        >
          {isLoadingReport && selectedId === id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />}
          Ver
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ReportIntro icon={ShieldCheck} title="¿Cuadran las cajas?">
        Compara el efectivo que <strong className="text-slate-300">debía haber</strong> con el que el cajero <strong className="text-slate-300">contó</strong> al
        cerrar. Un faltante ocasional puede ser un error; descuadres repetidos de la misma persona conviene revisarlos.
      </ReportIntro>

      {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard icon={ShieldCheck} label="Cierres" value={isLoading ? "…" : total} subtitle="Cajas cerradas en el período" color="indigo" />
        <SummaryCard icon={AlertTriangle} label="Con diferencia" value={isLoading ? "…" : withDiff} subtitle={total ? `${Math.round((withDiff / total) * 100)}% de los cierres` : "—"} color="amber" />
        <SummaryCard icon={Scale} label="Sobrante" value={isLoading ? "…" : formatCurrency(data?.totalSurplus)} subtitle="Contaron de más" color="cyan" />
        <SummaryCard icon={Scale} label="Faltante" value={isLoading ? "…" : formatCurrency(data?.totalShortage)} subtitle="Contaron de menos" color="rose" />
        <SummaryCard icon={Scale} label="Diferencia neta" value={isLoading ? "…" : formatCurrency(data?.netVariance)} subtitle="Sobrante − faltante" accentColor={primaryColor} />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Por cajero</h3>
        <DataTable
          data={(data?.byCashier ?? []).map((c) => ({ ...c, id: c.userId }))}
          columns={cashierColumns}
          itemsPerPage={5}
          minWidth={720}
          isLoading={isLoading}
          emptyMessage="No hay cierres de caja en este período."
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Cierres del período</h3>
        <DataTable
          data={(data?.sessions ?? []).map((s) => ({ ...s, id: s.cashSessionId }))}
          columns={sessionColumns}
          itemsPerPage={8}
          minWidth={980}
          isLoading={isLoading}
          rowClassName={(row) => (row.variance < -0.005 ? "bg-rose-500/5" : row.variance > 0.005 ? "bg-sky-500/5" : "")}
          emptyMessage="No hay cierres de caja en este período."
        />
      </div>

      <BoxDetailsModal isOpen={modalOpen} onClose={() => setModalOpen(false)} isLoadingBox={isLoadingReport} boxError={reportError} boxReport={report} />
    </div>
  );
}
