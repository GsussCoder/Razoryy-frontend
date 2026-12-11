import { useEffect, useRef } from "react";
import {
  Wallet,
  Banknote,
  ArrowLeftRight,
  TrendingDown,
  Scale,
  CalendarCheck,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import { formatClock, formatCurrency } from "../../../../lib/format";
import { useLiveStats } from "../../boxes/hooks/useLiveStats";
import { EMPTY_LIVE_STATS } from "../../boxes/components/LiveStatsCards";

/**
 * Estado de la caja de una sucursal hoy. Hace su propia consulta (live-stats, una sola vez al abrir la pestaña y
 * cuando se pulsa recargar), así que solo se pide cuando la pestaña está visible.
 * Con la caja cerrada muestra las cifras en 0. El historial de cierres vive ahora en "Control de cajas".
 */
export function TodayBoxPanel({ branchId, primaryColor, refreshKey = 0 }) {
  const live = useLiveStats(branchId);
  const stats = live.stats ?? EMPTY_LIVE_STATS;
  const isOpen = Boolean(live.stats);

  // Recarga manual desde el botón de la página (se ignora la primera ejecución: el hook ya consulta al montar).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    live.refetch();
  }, [refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!branchId) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
        Elige una sucursal para ver su caja de hoy.
      </div>
    );
  }

  if (!live.isReady) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
        Consultando el estado de la caja…
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 backdrop-blur-xl ${
          isOpen ? "border-emerald-500/20 bg-emerald-500/5" : "border-slate-800 bg-slate-900/70"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
              isOpen ? "border-emerald-500/30 bg-emerald-500/10" : "border-slate-700 bg-slate-800"
            }`}
          >
            <Wallet className={`h-5 w-5 ${isOpen ? "text-emerald-300" : "text-slate-400"}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{isOpen ? "Caja abierta hoy" : "No hay caja abierta"}</p>
            <p className="text-xs text-slate-400">
              {isOpen
                ? `${live.stats.branchName} · efectivo inicial ${formatCurrency(live.stats.openingCash)}`
                : "Las cifras se muestran en 0 hasta que se abra una caja en la sucursal."}
              {live.updatedAt && <span className="text-slate-500"> · actualizado {formatClock(live.updatedAt)}</span>}
            </p>
          </div>
        </div>
        {live.error && <span className="text-xs text-amber-300">Datos desactualizados: {live.error}</span>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={Wallet} label="Total cobrado" value={formatCurrency(stats.totalCollected)} subtitle="Efectivo + transferencia" color="emerald" />
        <SummaryCard icon={Banknote} label="Efectivo" value={formatCurrency(stats.cashIn)} subtitle="Cobros en efectivo" color="cyan" />
        <SummaryCard icon={ArrowLeftRight} label="Transferencias" value={formatCurrency(stats.transfer)} subtitle="Pagos digitales" color="indigo" />
        <SummaryCard icon={TrendingDown} label="Gastos" value={formatCurrency(stats.cashOut)} subtitle="Salidas en efectivo" color="rose" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SummaryCard icon={Scale} label="Efectivo esperado" value={formatCurrency(stats.expectedCash)} subtitle="Inicial + efectivo − gastos" accentColor={primaryColor} />
        <div className="grid grid-cols-3 gap-2">
          <SummaryCard icon={CalendarCheck} label="Reservadas" value={stats.appointmentsReserved} subtitle="Hoy" color="amber" />
          <SummaryCard icon={CheckCircle2} label="Finalizadas" value={stats.appointmentsFinished} subtitle="Hoy" color="emerald" />
          <SummaryCard icon={XCircle} label="Canceladas" value={stats.appointmentsCancelled} subtitle="Hoy" color="rose" />
        </div>
      </div>
    </div>
  );
}
