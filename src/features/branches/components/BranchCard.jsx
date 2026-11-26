import {
  Building2,
  MapPin,
  CheckCircle2,
  CircleOff,
  Loader2,
  Power,
} from "lucide-react";
import { getBranchAddressLines } from "../utils/branchAddress";
export default function BranchCard({ branch, isToggling, changeState }) {
  const addressLines = getBranchAddressLines(branch.address);
  const active = branch.isActive ?? branch.active ?? false;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-700/80 bg-slate-800/80 p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-500/50 hover:shadow-xl">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
              <Building2 className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h3 className="truncate font-semibold text-white">
                {branch.name || "Sucursal sin nombre"}
              </h3>

              <p className="mt-0.5 text-xs text-slate-500">Sucursal</p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
              active
                ? "bg-emerald-500/10 text-emerald-300"
                : "bg-slate-700 text-slate-300"
            }`}
          >
            {active ? <CheckCircle2 size={14} /> : <CircleOff size={14} />}

            {active ? "Activa" : "Inactiva"}
          </span>
        </div>

        <div className="mt-5 border-t border-slate-700/80 pt-4">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />

            <div className="min-w-0 space-y-1">
              {addressLines.length ? (
                addressLines.map((line, index) => (
                  <p
                    key={index}
                    className="wrap-break-word text-sm leading-5 text-slate-300"
                  >
                    {line}
                  </p>
                ))
              ) : (
                <p className="text-sm text-slate-500">
                  Dirección no registrada
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Acción activar / desactivar */}
      <div className="mt-5 border-t border-slate-700/80 pt-3.5">
        <button
          type="button"
          onClick={() => changeState(branch.id)}
          disabled={isToggling}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
            active
              ? "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
          }`}
        >
          {isToggling ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              {active ? "Desactivando..." : "Activando..."}
            </>
          ) : (
            <>
              <Power size={14} />
              {active ? "Desactivar sucursal" : "Activar sucursal"}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
