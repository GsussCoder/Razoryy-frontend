import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import { formatCurrency } from "../../../../lib/format";
import { useBranding } from "../../../../contexts/BrandingContext";

export function ReportKpiCards({ balance, isLoading }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const netValue = balance?.netBalance || 0;

  return (
    <div id="kpi-reports-cards" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <SummaryCard
        icon={TrendingUp}
        label="Ingresos totales"
        value={isLoading ? "..." : formatCurrency(balance?.totalRevenue)}
        subtitle="Cobros registrados"
        color="emerald"
      />
      <SummaryCard
        icon={TrendingDown}
        label="Gastos totales"
        value={isLoading ? "..." : formatCurrency(balance?.totalExpenses)}
        subtitle="Egresos operativos"
        color="rose"
      />
      <SummaryCard
        icon={DollarSign}
        label="Total neto"
        value={isLoading ? "..." : formatCurrency(netValue)}
        subtitle="Ingresos − Gastos"
        accentColor={primaryColor}
      />
    </div>
  );
}