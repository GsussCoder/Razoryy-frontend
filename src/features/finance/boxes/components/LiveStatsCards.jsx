import { Banknote, ArrowLeftRight, CalendarClock, CheckCircle2, Scale, TrendingDown, Wallet, XCircle } from "lucide-react";
import SummaryCard from "../../../../shared/components/ui/SummaryCard";
import { formatCurrency } from "../../../../lib/format";

/** Cifras en 0 que se muestran cuando la sucursal no tiene caja abierta. */
export const EMPTY_LIVE_STATS = Object.freeze({
  openingCash: 0,
  cashIn: 0,
  transfer: 0,
  cashOut: 0,
  totalCollected: 0,
  expectedCash: 0,
  appointmentsReserved: 0,
  appointmentsFinished: 0,
  appointmentsCancelled: 0,
});

/** Tarjetas de dinero de la caja abierta (a partir de las live-stats). */
export function CashStatsCards({ stats }) {
  return (
    <div
      className="grid gap-4"
      style={{
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
      }}
    >
      <SummaryCard
        icon={Wallet}
        label="Total cobrado"
        value={formatCurrency(stats.totalCollected)}
        subtitle="Efectivo + transferencias"
        color="emerald"
      />
      <SummaryCard icon={Banknote} label="Efectivo" value={formatCurrency(stats.cashIn)} subtitle="Cobrado en efectivo" color="indigo" />
      <SummaryCard
        icon={ArrowLeftRight}
        label="Transferencias"
        value={formatCurrency(stats.transfer)}
        subtitle="Pagos digitales"
        color="cyan"
      />
      <SummaryCard icon={TrendingDown} label="Gastos" value={formatCurrency(stats.cashOut)} subtitle="Salidas en efectivo" color="rose" />
      <SummaryCard
        icon={Scale}
        label="Efectivo esperado"
        value={formatCurrency(stats.expectedCash)}
        subtitle="Inicial + efectivo − gastos"
        color="amber"
      />
    </div>
  );
}

/** Contadores de citas del día: reservadas, finalizadas y canceladas. */
export function AppointmentCounters({ reserved, finished, cancelled, title = "Citas de hoy" }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">{title}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard icon={CalendarClock} label="Reservadas" value={reserved} subtitle="Pendientes de atender" color="indigo" />
        <SummaryCard icon={CheckCircle2} label="Finalizadas" value={finished} subtitle="Atendidas y cobradas" color="emerald" />
        <SummaryCard icon={XCircle} label="Canceladas" value={cancelled} subtitle="No se realizaron" color="rose" />
      </div>
    </div>
  );
}
