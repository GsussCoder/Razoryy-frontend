import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Archive,
  ArrowLeftRight,
  Ban,
  BarChart3,
  Building2,
  Coins,
  ShieldCheck,
} from "lucide-react";
import { useReports } from "../hooks/useReports";
import { useBranch } from "../../../../contexts/BranchContext";
import { useBranding } from "../../../../contexts/BrandingContext";
import { PeriodSummary } from "../components/PeriodSummary";
import { TodayBoxPanel } from "../components/TodayBoxPanel";
import { AttributionTab } from "../components/AttributionTab";
import { BranchResultsTab } from "../components/BranchResultsTab";
import { CashControlTab } from "../components/CashControlTab";
import { VoidedPaymentsTab } from "../components/VoidedPaymentsTab";
import { PayrollSummaryTab } from "../components/PayrollSummaryTab";
import ReportsToolbar from "../components/ReportsToolbar";
import { usePageTour } from "../../../../tours/usePageTour";
import { useBreakpoint } from "../../../../tours/useBreakpoint";
import { createReportsTour } from "../../../../tours/steps/reportsTour";
import PageHeader from "../../../../shared/components/ui/PageHeader";
import { toLocalDateKey } from "../../../../lib/format";

// branch: "none" = la pestaña no usa filtro de sucursal; "optional" = admite "Todas"; "required" = necesita una sola.
const TABS = [
  { id: "summary", label: "Resumen del período", icon: BarChart3, branch: "none" },
  { id: "branches", label: "Resultado por sucursal", icon: Building2, branch: "none" },
  { id: "today", label: "Caja del día", icon: Archive, branch: "required" },
  { id: "cash", label: "Control de cajas", icon: ShieldCheck, branch: "optional" },
  { id: "voided", label: "Anulaciones", icon: Ban, branch: "optional" },
  { id: "payroll", label: "Nómina", icon: Coins, branch: "none" },
  { id: "attribution", label: "Atribución de servicios", icon: ArrowLeftRight, branch: "none" },
];

export default function ReportsPage() {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { branchId: activeBranchId, branches } = useBranch();
  const isMobile = useBreakpoint();

  const today = toLocalDateKey();
  const firstDayOfMonth = toLocalDateKey(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [startDate, setStartDate] = useState(firstDayOfMonth);
  const [endDate, setEndDate] = useState(today);
  const [branchFilter, setBranchFilter] = useState(null); // null = todas las sucursales
  const [refreshKey, setRefreshKey] = useState(0);

  // La pestaña activa vive en la URL (?tab=cash): se puede enlazar y sobrevive a recargar la página.
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const activeTab = TABS.some((t) => t.id === requestedTab) ? requestedTab : "summary";

  usePageTour("reports", () => createReportsTour({ isMobile, activeTab }));

  const tabConfig = TABS.find((t) => t.id === activeTab);
  const selectTab = (id) => setSearchParams({ tab: id }, { replace: true });

  const validRange = Boolean(startDate && endDate && startDate <= endDate);

  const { balance, revenue, expenses, barbers, isLoading, error, refetch } = useReports({ startDate, endDate });

  // "required": si no hay filtro se usa la sucursal activa del usuario; "optional": null significa todas.
  const requiredBranchId = branchFilter ?? activeBranchId;
  const toolbarBranchValue = tabConfig.branch === "required" ? requiredBranchId : branchFilter;

  const handleRefresh = () => {
    refetch(true);
    setRefreshKey((k) => k + 1);
  };

  return (
    <div id="panel-reports" className="space-y-4">
      <PageHeader
        className="mb-2"
        eyebrow="Análisis"
        title="Informes y análisis"
        description="Resultado del negocio, control de cajas y auditoría. Solo visible para administradores."
        action={
          <ReportsToolbar
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onRefresh={handleRefresh}
            branchMode={tabConfig.branch}
            branchValue={toolbarBranchValue}
            onBranchChange={setBranchFilter}
            branches={branches}
          />
        }
      />

      {!validRange && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
          El rango de fechas no es válido: “Desde” debe ser anterior o igual a “Hasta”.
        </div>
      )}
      {error && activeTab === "summary" && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>
      )}

      <div
        id="reports-tabs"
        role="tablist"
        aria-label="Secciones de reportes"
        className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5 backdrop-blur-xl"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => selectTab(tab.id)}
              style={isActive ? { backgroundColor: primaryColor } : undefined}
              className={`flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                isActive ? "text-white shadow-md" : "bg-slate-800/40 text-slate-400 hover:bg-slate-800/80 hover:text-white"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? "text-white" : "text-slate-400"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div id="reports-active-view">
        {activeTab === "summary" && (
          <PeriodSummary balance={balance} revenue={revenue} expenses={expenses} barbers={barbers} isLoading={isLoading} />
        )}
        {activeTab === "branches" && (
          <BranchResultsTab startDate={startDate} endDate={endDate} enabled={validRange} refreshKey={refreshKey} />
        )}
        {activeTab === "today" && (
          <TodayBoxPanel branchId={requiredBranchId} primaryColor={primaryColor} refreshKey={refreshKey} />
        )}
        {activeTab === "cash" && (
          <CashControlTab startDate={startDate} endDate={endDate} branchId={branchFilter} enabled={validRange} refreshKey={refreshKey} />
        )}
        {activeTab === "voided" && (
          <VoidedPaymentsTab startDate={startDate} endDate={endDate} branchId={branchFilter} enabled={validRange} refreshKey={refreshKey} />
        )}
        {activeTab === "payroll" && (
          <PayrollSummaryTab startDate={startDate} endDate={endDate} refreshKey={refreshKey} />
        )}
        {activeTab === "attribution" && <AttributionTab startDate={startDate} endDate={endDate} />}
      </div>
    </div>
  );
}
