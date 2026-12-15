import { useMemo, useState } from "react";
import {
  CheckCircle,
  Info,
  MapPinned,
  MessageSquare,
  Sparkles,
  Users,
  Lock,
  Globe,
} from "lucide-react";
import { getPlansForRegion, getPricing, PLAN_IDS } from "../../../lib/pricing";
import { getExtrasSummary } from "../../../lib/pricingEngine";
import { useRegion } from "../../../hooks/useRegion";

/**
 * Features por plan. Esta info también podría vivir en `lib/pricing.js`
 * si quieres que sea la fuente única. Por ahora vive aquí.
 */
const FEATURES = {
  SOLO: [
    {
      text: "Hasta 2 personas (dueño + 1)",
      desc: "El dueño y un empleado pueden operar la app.",
    },
    { text: "1 sucursal", desc: "Administra un único local comercial." },
    {
      text: "Agendamiento de citas",
      desc: "Tus clientes reservan su espacio de manera digital las 24 horas del día.",
    },
    {
      text: "Apertura y cierre de caja",
      desc: "Lleva un control del efectivo inicial y final de cada jornada.",
    },
    {
      text: "Comisiones automáticas",
      desc: "Calcula el porcentaje exacto que le corresponde a cada empleado.",
    },
    {
      text: "Notificaciones de citas",
      desc: "Serás notificado cuando un cliente agende una cita.",
    },
    {
      text: "Historial de pagos y gastos",
      desc: "Registro de los egresos, compras de insumos y salarios.",
    },
    {
      text: "Personalización de marca",
      desc: "Personaliza logo y nombre de tu negocio.",
    },
  ],
  PRO: [
    {
      text: "Hasta 4 empleados incluidos",
      desc: "Puedes añadir hasta 4 empleados extra para llegar a 8.",
      highlight: true,
    },
    {
      text: "Hasta 2 sucursales",
      desc: "1 incluida + 1 adicional con costo extra.",
      highlight: true,
    },
    {
      text: "Reportes avanzados",
      desc: "Análisis de clientes frecuentes, horas pico y proyección de metas.",
      highlight: true,
    },
    {
      text: "Agendamiento de citas",
      desc: "Tus clientes reservan su espacio de manera digital las 24 horas del día.",
    },
    {
      text: "Apertura y cierre de caja",
      desc: "Lleva un control del efectivo inicial y final de cada jornada.",
    },
    {
      text: "Comisiones automáticas",
      desc: "Calcula el porcentaje exacto que le corresponde a cada empleado.",
    },
    {
      text: "Notificaciones de citas",
      desc: "Serás notificado cuando un cliente agende una cita.",
    },
    {
      text: "Historial de pagos y gastos",
      desc: "Registro de los egresos, compras de insumos y salarios.",
    },
    { text: "Soporte activo", desc: "Canal de ayuda vía WhatsApp o correo." },
    {
      text: "Personalización de marca",
      desc: "Personaliza logo y nombre de tu negocio.",
    },
  ],
  BUSINESS: [
    {
      text: "Empleados ilimitados",
      desc: "Sin límite de perfiles. Crece tu equipo sin cupos.",
      highlight: true,
    },
    {
      text: "Sucursales ilimitadas",
      desc: "Administra todas tus sedes desde una única cuenta.",
      highlight: true,
    },
    {
      text: "Reportes avanzados + exportación",
      desc: "Todos los reportes y exportación a Excel/PDF.",
      highlight: true,
    },
    {
      text: "Soporte prioritario 24/7",
      desc: "Canal directo con nuestro equipo por WhatsApp, teléfono o correo.",
      highlight: true,
    },
    {
      text: "Todo lo de PRO",
      desc: "Incluye todas las funciones del plan PRO sin limitaciones.",
    },
    {
      text: "Multi-sucursal avanzado",
      desc: "Consolidación de caja, inventario y reportes entre todas tus sucursales.",
    },
  ],
};

const REGION_OPTIONS = [
  { code: "CO", label: "Colombia (COP)" },
  { code: "VE", label: "Venezuela (USD)" },
  { code: "CL", label: "Chile (USD)" },
  { code: "AR", label: "Argentina (USD)" },
  { code: "_DEFAULT", label: "Internacional (USD)" },
];

export function PricingSection({ scrollToContact }) {
  const { country, setCountry, isLoading: isDetecting } = useRegion();
  const [activeTooltip, setActiveTooltip] = useState(null);

  const plans = useMemo(() => getPlansForRegion(country), [country]);
  const pricing = useMemo(() => getPricing(country), [country]);

  return (
    <section id="price" className="relative pt-24 pb-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Planes
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Planes profesionales y transparentes
          </h2>
          <p className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto">
            Elige el plan que mejor se adapte a tu negocio. Empieza sin riesgo
            con {pricing.trialDays} días gratis.
          </p>

          {/* Selector de región */}
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/70 backdrop-blur px-3 py-1.5 text-xs">
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-slate-400">Región:</span>
            <select
              value={country || "_DEFAULT"}
              onChange={(e) => setCountry(e.target.value)}
              disabled={isDetecting}
              className="cursor-pointer bg-transparent text-slate-200 font-medium focus:outline-none disabled:opacity-50"
            >
              {REGION_OPTIONS.map((r) => (
                <option key={r.code} value={r.code} className="bg-slate-900">
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-5 items-stretch">
          {plans.map((plan) => {
            const extrasSummary = getExtrasSummary(plan.id, country);
            const features = FEATURES[plan.id] || [];
            const hasExtras =
              plan.extras.employee.max > 0 || plan.extras.branch.max > 0;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-6 sm:p-7 border flex flex-col justify-between backdrop-blur-md transition-all duration-300 ${
                  plan.popular
                    ? "bg-indigo-950/25 border-indigo-500/50 shadow-2xl shadow-indigo-500/10 lg:-translate-y-2"
                    : "bg-slate-900/70 border-white/10 hover:border-white/20 shadow-xl shadow-black/20"
                }`}
              >
                {plan.badge && (
                  <div
                    className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 text-xs font-semibold rounded-full shadow-lg whitespace-nowrap ${
                      plan.popular
                        ? "bg-linear-to-r from-indigo-600 to-cyan-500 text-white shadow-indigo-500/30"
                        : "bg-slate-800 border border-white/10 text-slate-200 shadow-black/30"
                    }`}
                  >
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-xl font-bold tracking-wide text-white">
                      {plan.name}
                    </h3>
                    <span className="text-xs font-medium text-slate-400 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                      {plan.currency}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-400 mb-5">
                    {plan.subtitle}
                  </p>

                  <div className="mb-5 pb-5 border-b border-white/10">
                    <span className="text-4xl font-extrabold text-white tracking-tight">
                      {plan.symbol}
                      {plan.basePrice.toLocaleString("es-CO")}
                    </span>
                    <span className="text-slate-400 text-sm ml-1">/mes</span>

                    <div className="flex flex-wrap gap-2 mt-4">
                      {plan.summary.map((item, sIdx) => (
                        <span
                          key={sIdx}
                          className="text-xs font-medium px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Fila de extras disponibles */}
                  <div
                    className={`mb-5 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                      hasExtras
                        ? "border-slate-700/60 bg-slate-950/60 text-slate-300"
                        : "border-slate-800/60 bg-slate-950/40 text-slate-500"
                    }`}
                  >
                    {hasExtras ? (
                      <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    ) : (
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                    )}
                    <span className="leading-relaxed">{extrasSummary}</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {features.map((feature, fIdx) => {
                      const tooltipId = `${plan.id}-${fIdx}`;
                      const isVisible = activeTooltip === tooltipId;

                      return (
                        <li
                          key={fIdx}
                          className="flex items-start gap-2.5 relative group"
                          onMouseEnter={() => setActiveTooltip(tooltipId)}
                          onMouseLeave={() => setActiveTooltip(null)}
                          onTouchStart={(e) => {
                            e.stopPropagation();
                            setActiveTooltip(isVisible ? null : tooltipId);
                          }}
                        >
                          <CheckCircle
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              feature.highlight
                                ? "text-cyan-400"
                                : "text-indigo-400"
                            }`}
                          />
                          <span
                            className={`text-sm border-b border-dotted pb-0.5 leading-snug select-none cursor-pointer inline transition-colors ${
                              feature.highlight
                                ? "text-white font-semibold border-cyan-500/50"
                                : "text-slate-300 border-slate-600 md:hover:text-white"
                            }`}
                          >
                            {feature.text}{" "}
                            <Info className="w-3.5 h-3.5 text-slate-500 inline align-text-top ml-0.5" />
                          </span>

                          {isVisible && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 p-3 bg-slate-950 border border-white/15 text-slate-200 text-xs leading-relaxed rounded-xl shadow-2xl z-30 pointer-events-none">
                              {feature.desc}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <a
                  href="/register"
                  className={`block text-center py-3 px-4 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                    plan.popular
                      ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25"
                      : "bg-white/10 hover:bg-white/15 border border-white/10 text-white"
                  }`}
                >
                  Iniciar prueba gratis de {pricing.trialDays} días
                </a>
              </div>
            );
          })}
        </div>

        <div className="max-w-6xl mx-auto mt-8 rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-md p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left">
            <h4 className="text-base font-bold text-white mb-1">
              ¿Necesitas más empleados o sucursales?
            </h4>
            <p className="text-sm text-slate-400">
              Amplía tu plan en cualquier momento sin cambiar de cuenta.
              Disponible en PRO (con tope) y BUSINESS (ilimitado).
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs sm:text-sm text-slate-200">
              <Users className="w-4 h-4 text-indigo-400" />
              <span>
                Empleado extra:{" "}
                <strong className="text-white">
                  +{pricing.symbol}
                  {pricing.plans.PRO.extras.employee.toLocaleString("es-CO")}
                </strong>
                /mes
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs sm:text-sm text-slate-200">
              <MapPinned className="w-4 h-4 text-cyan-400" />
              <span>
                Sucursal extra:{" "}
                <strong className="text-white">
                  +{pricing.symbol}
                  {pricing.plans.PRO.extras.branch.toLocaleString("es-CO")}
                </strong>
                /mes
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToContact}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            Cotizar a medida
          </button>
        </div>
      </div>
    </section>
  );
}
