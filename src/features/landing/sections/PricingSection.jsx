import { useState } from "react";
import {
  CheckCircle,
  Info,
  MapPinned,
  MessageSquare,
  Sparkles,
  Users,
} from "lucide-react";

const AVAILABLE_PLANS = [
  {
    name: "PRO",
    subtitle: "Ideal para locales independientes o equipos pequeños.",
    price: "40.000",
    popular: true,
    badge: "Plan independiente",
    summary: ["Hasta 2 empleados", "Hasta 1 sucursal"],
    features: [
      {
        text: "Hasta 2 empleados",
        desc: "Soporta hasta dos perfiles de empleados trabajando de forma simultánea en la app.",
      },
      {
        text: "Hasta 1 sucursal",
        desc: "Ideal para administrar de forma centralizada un único local comercial.",
      },
      {
        text: "Asignación de servicios a cada empleado",
        desc: "Vincula cortes, lavados o tintes específicos a los especialistas que los realizan.",
      },
      {
        text: "Gestión de empleados",
        desc: "Controla permisos de acceso al sistema y roles de tu equipo de trabajo.",
      },
      {
        text: "Reportes detallados",
        desc: "Visualiza gráficos de ventas diarias, servicios más pedidos y rendimiento.",
      },
      {
        text: "Apertura y cierre de caja",
        desc: "Lleva un control estricto del efectivo inicial y final de cada jornada laboral.",
      },
      {
        text: "Agendamiento de citas",
        desc: "Tus clientes reservan su espacio de manera digital las 24 horas del día.",
      },
      {
        text: "Comisiones automáticas",
        desc: "Calcula el porcentaje exacto que le corresponde a cada especialista al instante.",
      },
      {
        text: "Notificaciones de citas",
        desc: "Serás notificado inmediatamente cuando un cliente agende una cita.",
      },
      {
        text: "Automatización de tus finanzas básicas",
        desc: "Automatiza el cálculo de ingresos netos restando los costos operativos esenciales.",
      },
      {
        text: "Historial de pagos y gastos",
        desc: "Registro completo de todos los egresos, compras de insumos y salarios.",
      },
      {
        text: "Ajustes de pago a empleados",
        desc: "Modifica bonificaciones o deducciones salariales personalizadas por empleado.",
      },
      {
        text: "Soporte activo",
        desc: "Acceso a nuestro canal de ayuda preferencial vía WhatsApp o correo.",
      },
    ],
  },
  {
    name: "BUSINESS",
    subtitle: "Para negocios en crecimiento con mayor volumen y equipo.",
    price: "80.000",
    summary: ["Hasta 8 empleados", "Hasta 2 sucursales", "Reportes avanzados"],
    features: [
      {
        text: "Hasta 8 empleados",
        desc: "Soporta hasta ocho perfiles de empleados trabajando de forma simultánea en la app.",
        highlight: true,
      },
      {
        text: "Hasta 2 sucursales",
        desc: "Sincroniza y monitorea dos locales diferentes desde una sola cuenta master.",
        highlight: true,
      },
      {
        text: "Reportes avanzados",
        desc: "Análisis predictivo de clientes frecuentes, horas pico y proyección de metas.",
        highlight: true,
      },
      {
        text: "Asignación de servicios a cada empleado",
        desc: "Vincula cortes, lavados o tintes específicos a los empleados que los realizan.",
      },
      {
        text: "Gestión de empleados",
        desc: "Controla permisos de acceso al sistema y roles de tu equipo de trabajo.",
      },
      {
        text: "Reportes detallados",
        desc: "Visualiza gráficos de ventas diarias, servicios más pedidos y rendimiento.",
      },
      {
        text: "Apertura y cierre de caja",
        desc: "Lleva un control estricto del efectivo inicial y final de cada jornada laboral.",
      },
      {
        text: "Agendamiento de citas",
        desc: "Tus clientes reservan su espacio de manera digital las 24 horas del día.",
      },
      {
        text: "Comisiones automáticas",
        desc: "Calcula el porcentaje exacto que le corresponde a cada empleado al instante.",
      },
      {
        text: "Notificaciones de citas",
        desc: "Serás notificado inmediatamente cuando un cliente agende una cita.",
      },
      {
        text: "Automatización de tus finanzas básicas",
        desc: "Automatiza el cálculo de ingresos netos restando los costos operativos esenciales.",
      },
      {
        text: "Historial de pagos y gastos",
        desc: "Registro completo de todos los egresos, compras de insumos y salarios.",
      },
      {
        text: "Ajustes de pago a empleados",
        desc: "Modifica bonificaciones o deducciones salariales personalizadas por empleado.",
      },
      {
        text: "Soporte activo",
        desc: "Acceso a nuestro canal de ayuda preferencial vía WhatsApp o correo.",
      },
    ],
  },
];

export function PricingSection({ scrollToContact }) {
  const [activeTooltip, setActiveTooltip] = useState(null);

  return (
    <section id="price" className="relative pt-24 pb-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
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
            con 20 días gratis.
          </p>
        </div>

        {/* Tarjetas de Planes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">
          {AVAILABLE_PLANS.map((plan, idx) => (
            <div
              key={idx}
              className={`relative rounded-2xl p-6 sm:p-8 border flex flex-col justify-between backdrop-blur-md transition-all duration-300 ${
                plan.popular
                  ? "bg-indigo-950/25 border-indigo-500/50 shadow-2xl shadow-indigo-500/10"
                  : "bg-slate-900/70 border-white/10 hover:border-white/20 shadow-xl shadow-black/20"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-linear-to-r from-indigo-600 to-cyan-500 text-white text-xs font-semibold rounded-full shadow-lg shadow-indigo-500/30 whitespace-nowrap">
                  {plan.badge}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-xl font-bold tracking-wide text-white">
                    {plan.name}
                  </h3>
                  <span className="text-xs font-medium text-slate-400 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                    COP
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-400 mb-5">
                  {plan.subtitle}
                </p>

                <div className="mb-5 pb-5 border-b border-white/10">
                  <span className="text-4xl font-extrabold text-white tracking-tight">
                    ${plan.price}
                  </span>
                  <span className="text-slate-400 text-sm ml-1">/mes</span>

                  {/* Resumen rápido de diferencias */}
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

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5 mb-8">
                  {plan.features.map((feature, fIdx) => {
                    const tooltipId = `${idx}-${fIdx}`;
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
                Iniciar prueba gratis de 15 días
              </a>
            </div>
          ))}
        </div>

        {/* Banner de adicionales y plan a medida */}
        <div className="max-w-5xl mx-auto mt-8 rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-md p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left">
            <h4 className="text-base font-bold text-white mb-1">
              ¿Necesitas más empleados o sucursales?
            </h4>
            <p className="text-sm text-slate-400">
              Escala tu plan en cualquier momento sin cambiar de cuenta.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs sm:text-sm text-slate-200">
              <Users className="w-4 h-4 text-indigo-400" />
              <span>
                Empleado extra:{" "}
                <strong className="text-white">+$5.000 COP</strong>/mes
              </span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs sm:text-sm text-slate-200">
              <MapPinned className="w-4 h-4 text-cyan-400" />
              <span>
                Sucursal extra:{" "}
                <strong className="text-white">+$10.000 COP</strong>/mes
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
