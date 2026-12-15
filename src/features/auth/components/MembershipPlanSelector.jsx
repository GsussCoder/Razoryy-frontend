import { useMemo } from "react";
import { CheckCircle, Lock, Users } from "lucide-react";
import { getPlansForRegion } from "../../../lib/pricing";

/**
 * Selector de plan de membresía para el registro (paso 1).
 * Usa `lib/pricing` como fuente de verdad, así el precio y los cupos
 * que ve el usuario coinciden con la landing y con lo que el backend guarda.
 *
 * Props:
 *  - value: plan elegido (ej. "PRO")
 *  - onChange: handler estándar de input (recibe el evento)
 *  - country: país del usuario (ISO o nombre). Si no viene, cae a USD.
 */
export default function MembershipPlanSelector({ value, onChange, country }) {
  const plans = useMemo(() => getPlansForRegion(country), [country]);

  return (
    <div className="space-y-2.5">
      {plans.map((plan) => {
        const isSelected = value === plan.id;
        const hasExtras =
          plan.extras.employee.max > 0 || plan.extras.branch.max > 0;

        return (
          <label
            key={plan.id}
            className={`relative flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-all ${
              isSelected
                ? "border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30"
                : "border-white/10 bg-slate-950/60 hover:border-white/20"
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-2.5 right-3 rounded-full bg-linear-to-r from-indigo-600 to-cyan-500 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-md">
                Recomendado
              </span>
            )}

            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="membership"
                value={plan.id}
                checked={isSelected}
                onChange={onChange}
                className="mt-1 accent-indigo-500"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">
                    {plan.name}
                  </span>
                  <span className="shrink-0 text-sm font-bold tabular-nums text-white">
                    {plan.symbol}
                    {plan.basePrice.toLocaleString("es-CO")}
                    <span className="text-slate-400 font-normal text-xs">
                      /mes
                    </span>
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">{plan.subtitle}</p>
              </div>
            </div>

            {/* Cupos del plan */}
            <div className="flex flex-wrap gap-1.5 pl-6">
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                <Users className="h-3 w-3" />
                Hasta{" "}
                {plan.includedEmployees +
                  (plan.extras.employee.max === Infinity
                    ? "∞"
                    : plan.extras.employee.max)}{" "}
                empleados
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                Hasta{" "}
                {plan.includedBranches +
                  (plan.extras.branch.max === Infinity
                    ? "∞"
                    : plan.extras.branch.max)}{" "}
                {plan.includedBranches +
                  (plan.extras.branch.max === Infinity
                    ? 0
                    : plan.extras.branch.max) ===
                1
                  ? "sucursal"
                  : "sucursales"}
              </span>
            </div>

            {/* Extras */}
            <div
              className={`ml-6 flex items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] leading-relaxed ${
                hasExtras
                  ? "border-slate-700/60 bg-slate-950/40 text-slate-400"
                  : "border-slate-800/60 bg-slate-950/30 text-slate-500"
              }`}
            >
              {hasExtras ? (
                <>
                  <CheckCircle className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                  <span>
                    Extras disponibles:{" "}
                    {plan.extras.employee.max > 0 && (
                      <>
                        hasta{" "}
                        {plan.extras.employee.max === Infinity
                          ? "ilimitados"
                          : plan.extras.employee.max}{" "}
                        emp. extra (+{plan.symbol}
                        {plan.extrasPrices.employee.toLocaleString("es-CO")}
                        /mes c/u)
                      </>
                    )}
                    {plan.extras.employee.max > 0 &&
                      plan.extras.branch.max > 0 &&
                      " · "}
                    {plan.extras.branch.max > 0 && (
                      <>
                        {plan.extras.branch.max === Infinity
                          ? "sucursales ilimitadas"
                          : `${plan.extras.branch.max} suc. extra`}{" "}
                        (+{plan.symbol}
                        {plan.extrasPrices.branch.toLocaleString("es-CO")}/mes)
                      </>
                    )}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" />
                  <span>Sin extras — para ampliar, sube de plan</span>
                </>
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
}
