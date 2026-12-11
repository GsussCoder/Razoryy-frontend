import { useMemo } from "react";
import { TrendingUp, TrendingDown, DollarSign, Users } from "lucide-react";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import DataTable from "../../../../shared/components/ui/DataTable";
import { formatCurrency } from "../../../../lib/format";
import { useBranding } from "../../../../contexts/BrandingContext";

export function PeriodSummary({
  balance,
  revenue,
  expenses,
  barbers,
  isLoading,
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const netValue = balance?.netBalance || 0;

  // 1. Cálculo exacto del gráfico
  const chartData = useMemo(() => {
    const series = revenue?.series || [];

    // Encontrar el valor máximo real (ej. si el día más alto fue $150.000, este será el valor)
    const maxVal = Math.max(...series.map((p) => Number(p.total) || 0), 1);

    // El techo del gráfico será ese máximo + un 10% de margen para que la barra más alta no toque el borde superior
    const yAxisMax = maxVal * 1.1;

    // Gastos promedio
    const totalExpenses = Number(expenses?.totalExpenses) || 0;
    const avgDailyExpense =
      series.length > 0 ? totalExpenses / series.length : 0;

    return {
      series: series.map((p) => {
        const total = Number(p.total) || 0;
        // Calcular el porcentaje exacto que sube la barra respecto al techo del gráfico
        const heightPercentage = (total / yAxisMax) * 100;

        return {
          date: p.date,
          total,
          count: Number(p.count) || 0,
          heightPercentage: Math.max(heightPercentage, 0.5), // Mínimo 0.5% para que se vea un hilito si hay ingresos
        };
      }),
      avgDailyExpense,
      // Posición exacta de la línea de gastos
      expensePercentage: Math.min((avgDailyExpense / yAxisMax) * 100, 100),
      yAxisMax,
    };
  }, [revenue, expenses]);

  // Datos de la tabla de barberos
  const barbersData = useMemo(() => {
    const list = Array.isArray(barbers?.barbers) ? barbers.barbers : [];
    return [...list].sort(
      (a, b) => (b.revenueGenerated || 0) - (a.revenueGenerated || 0),
    );
  }, [barbers]);

  const barberColumns = [
    {
      header: "Empleado",
      accessor: "employeeName",
      render: (v) => (
        <span className="font-medium text-white">{v || "Sin nombre"}</span>
      ),
    },
    {
      header: "Servicios realizados",
      accessor: "paidItems",
      render: (v) => (
        <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
          {v} servicios
        </span>
      ),
    },
    {
      header: "Total generado",
      accessor: "revenueGenerated",
      render: (v) => (
        <span className="font-semibold tabular-nums text-emerald-300">
          {formatCurrency(v)}
        </span>
      ),
    },
    {
      header: "Comisión",
      accessor: "payoutAmount",
      render: (v) => (
        <span className="font-medium tabular-nums text-slate-300">
          {formatCurrency(v)}
        </span>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
          />
        ))}
      </div>
    );
  }

  // Las guías del Eje Y (25%, 50%, 75%, 100%)
  const yGuides = [25, 50, 75, 100];

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={TrendingUp}
          label="Ingresos totales"
          value={formatCurrency(balance?.totalRevenue)}
          subtitle="Cobros registrados en el período"
          color="emerald"
        />
        <SummaryCard
          icon={TrendingDown}
          label="Gastos totales"
          value={formatCurrency(balance?.totalExpenses)}
          subtitle="Egresos del período"
          color="rose"
        />
        <SummaryCard
          icon={DollarSign}
          label="Balance neto"
          value={formatCurrency(netValue)}
          subtitle={
            netValue >= 0
              ? "El negocio está en positivo"
              : "El negocio está en pérdida"
          }
          accentColor={primaryColor}
        />
      </div>

      {/* Gráfico de ingresos diarios */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 pb-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Ingresos por día
            </h3>
            <p className="text-xs text-slate-400">
              Comparado con el gasto promedio diario del período
            </p>
          </div>
          {chartData.avgDailyExpense > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-400" />
              Gasto promedio: {formatCurrency(chartData.avgDailyExpense)}/día
            </span>
          )}
        </div>

        {chartData.series.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No hay ingresos registrados en este rango.
          </p>
        ) : (
          <div className="flex h-72 w-full">
            {/* Eje Y (Montos) */}
            <div className="flex flex-col justify-between pr-3 text-[10px] font-medium text-slate-500 tabular-nums text-right w-16 pb-6">
              <span>
                {formatCurrency(chartData.yAxisMax).replace(",00", "")}
              </span>
              <span>
                {formatCurrency(chartData.yAxisMax * 0.75).replace(",00", "")}
              </span>
              <span>
                {formatCurrency(chartData.yAxisMax * 0.5).replace(",00", "")}
              </span>
              <span>
                {formatCurrency(chartData.yAxisMax * 0.25).replace(",00", "")}
              </span>
              <span>$ 0</span>
            </div>

            {/* Área del gráfico */}
            <div className="relative flex-1 border-l border-b border-slate-700/60 pb-6">
              {/* Líneas guías (Grid) */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6">
                <div className="border-t border-slate-700/40 w-full" />
                <div className="border-t border-slate-700/40 w-full" />
                <div className="border-t border-slate-700/40 w-full" />
                <div className="border-t border-slate-700/40 w-full" />
                <div className="border-t border-slate-700/40 w-full" />{" "}
                {/* Línea base */}
              </div>

              {/* Línea de Gasto Promedio (Roja) */}
              {chartData.avgDailyExpense > 0 && (
                <div
                  className="absolute inset-x-0 z-20 border-t-2 border-dashed border-rose-500/60 pointer-events-none flex items-center transition-all duration-500"
                  style={{
                    bottom: `calc(${chartData.expensePercentage}% + 1.5rem)`,
                  }}
                >
                  <div className="absolute right-0 -translate-y-1/2 rounded bg-rose-500/10 px-1.5 py-0.5 text-[9px] font-bold text-rose-400 border border-rose-500/20 translate-x-1">
                    Promedio
                  </div>
                </div>
              )}

              {/* Barras animadas */}
              <div className="absolute inset-0 flex items-end gap-2 sm:gap-4 px-2 pb-6 z-10">
                {chartData.series.map((point, index) => (
                  <div
                    key={point.date}
                    className="group relative flex h-full flex-1 flex-col justify-end items-center"
                  >
                    {/* Tooltip hover */}
                    <div className="absolute bottom-full mb-2 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center group-hover:flex animate-in fade-in zoom-in-95 duration-200">
                      <div className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 shadow-xl whitespace-nowrap">
                        <p className="text-[10px] font-medium text-slate-400 mb-0.5">
                          {new Date(
                            point.date + "T00:00:00",
                          ).toLocaleDateString("es-CO", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                        <p className="text-sm font-bold text-emerald-400">
                          {formatCurrency(point.total)}
                        </p>
                        <p className="text-[9px] text-slate-500">
                          {point.count} cobros
                        </p>
                      </div>
                      <div className="h-2 w-2 rotate-45 border-b border-r border-slate-700 bg-slate-800 -mt-1" />
                    </div>

                    {/* Barra */}
                    <div
                      className="w-full max-w-[48px] rounded-t-sm bg-gradient-to-t from-[var(--bar-from)] to-[var(--bar-to)] transition-all duration-500 ease-out hover:brightness-125 hover:shadow-[0_0_15px_var(--bar-glow)] animate-in slide-in-from-bottom-8"
                      style={{
                        height: `${point.heightPercentage}%`,
                        animationDelay: `${index * 50}ms`,
                        animationFillMode: "both",
                        "--bar-from": `color-mix(in srgb, ${primaryColor} 40%, transparent)`,
                        "--bar-to": primaryColor,
                        "--bar-glow": `color-mix(in srgb, ${primaryColor} 40%, transparent)`,
                      }}
                    />

                    {/* Etiqueta Eje X (Fecha) */}
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-medium text-slate-500 transition-colors group-hover:text-slate-300">
                      {point.date?.split("-")[2]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabla de rendimiento */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-white">
            Rendimiento por empleado
          </h3>
        </div>
        <DataTable
          data={barbersData}
          columns={barberColumns}
          itemsPerPage={8}
          minWidth={600}
          isLoading={isLoading}
          emptyMessage="No hay servicios registrados en este período."
        />
      </div>
    </div>
  );
}
