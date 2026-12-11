import { Building2, MapPin, Loader2, Power } from "lucide-react";
import { useBranding } from "../../../contexts/BrandingContext";
import { getBranchAddressLines } from "../utils/branchAddress";

export default function BranchCard({ branch, isToggling, changeState }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const branchId = branch.id ?? branch._id;
  const addressLines = getBranchAddressLines(branch.address);
  const active = branch.isActive ?? branch.active ?? false;

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border bg-slate-900/70 border-slate-800 p-5 shadow-xl backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20 ${
        active ? "border-slate-800" : "border-slate-800 opacity-85 hover:opacity-100"
      }`}
    >
      <div>
        {/* Cabecera de la tarjeta */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                active
                  ? ""
                  : "border-slate-700/70 bg-slate-800/60 text-slate-400"
              }`}
              style={
                active
                  ? {
                      color: primaryColor,
                      backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
                      borderColor: `color-mix(in srgb, ${primaryColor} 25%, transparent)`,
                    }
                  : undefined
              }
            >
              <Building2 className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-base font-bold tracking-tight text-white">
                {branch.name || "Sucursal sin nombre"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {active ? "Sede operativa" : "Sede pausada"}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              active
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-slate-700/70 bg-slate-800/60 text-slate-400"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                active ? "bg-emerald-400" : "bg-slate-500"
              }`}
            />
            {active ? "Activa" : "Inactiva"}
          </span>
        </div>

        {/* Dirección */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />

            <div className="min-w-0 space-y-1">
              {addressLines.length > 0 ? (
                addressLines.map((line, index) => (
                  <p
                    key={index}
                    className="wrap-break-word text-sm leading-snug text-slate-300"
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
      <div className="mt-5 border-t border-white/10 pt-3.5">
        <button
          type="button"
          onClick={() => changeState(branchId)}
          disabled={isToggling}
          className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            active
              ? "border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
              : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
          }`}
        >
          {isToggling ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {active ? "Desactivando..." : "Activando..."}
            </>
          ) : (
            <>
              <Power className="h-3.5 w-3.5" />
              {active ? "Desactivar sucursal" : "Activar sucursal"}
            </>
          )}
        </button>
      </div>
    </article>
  );
}