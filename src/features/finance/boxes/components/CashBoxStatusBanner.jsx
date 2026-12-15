import { Box, RefreshCw, Lock, Loader2, ChevronRight } from "lucide-react";
import { formatClock, formatCurrency } from "../../../../lib/format";
import PrimaryButton from "../../../../shared/components/ui/PrimaryButton";

export default function CashBoxStatusBanner({
  stats,
  isReady,
  canOperate,
  onOpen,
  onClose,
  onDetails,
  error,
  updatedAt,
  isRefreshing,
  onRefresh,
}) {
  if (!isReady) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
        Consultando el estado de la caja…
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900">
            <Box className="h-5 w-5 text-slate-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-200">
              No hay caja abierta
            </p>
            <p className="text-xs text-slate-400">
              {canOperate
                ? "Abre la caja para poder registrar cobros del día."
                : "Pide a un cajero o administrador que abra la caja para poder cobrar."}
            </p>
            {error && <p className="mt-1 text-xs text-amber-400">{error}</p>}
          </div>
        </div>
        {canOperate && (
          <PrimaryButton id="open-box-button" className="shrink-0" onClick={onOpen}>
            Abrir caja
          </PrimaryButton>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        {/* Icono con acento esmeralda */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10">
          <Box className="h-5 w-5 text-emerald-400" />
        </div>

        <div className="flex min-w-0 flex-col justify-center gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-white">Caja abierta</p>

            {/* Badge: En turno */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              En turno
            </span>

            {/* Badge: Sucursal */}
            {stats.branchName && (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                <Lock className="h-3 w-3 text-slate-400" />
                {stats.branchName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 sm:gap-3">
            <p>
              Efectivo inicial{" "}
              <span className="font-medium tabular-nums text-slate-200">
                {formatCurrency(stats.openingCash)}
              </span>
            </p>
            {updatedAt && (
              <p className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-slate-600" />
                Actualizado {formatClock(updatedAt)}
              </p>
            )}
            {error && (
              <p className="text-amber-400">Datos desactualizados: {error}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            title="Actualizar ahora"
            className="cursor-pointer rounded-xl border border-slate-700/50 bg-slate-800 p-2.5 text-slate-400 transition-colors hover:bg-slate-700 hover:text-slate-200"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>
        )}
        {canOperate && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-400 transition-colors hover:bg-rose-500/20"
          >
            <Lock className="h-4 w-4" />
            Cerrar caja
          </button>
        )}
        {onDetails && (
          <button
            type="button"
            onClick={onDetails}
            title="Ver cajas"
            className="cursor-pointer rounded-xl border border-slate-700/50 bg-slate-800 p-2.5 text-slate-400 transition-colors hover:bg-slate-700 hover:text-slate-200"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
