import { useEffect, useState } from "react";
import {
  Calendar,
  DollarSign,
  ImageIcon,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";

const TABS = [
  {
    id: "dashboard",
    label: "Caja y Finanzas",
    icon: LayoutDashboard,
    title: "Control total de tu caja diaria",
    description:
      "Visualiza ingresos, egresos y cierre de caja en tiempo real sin hojas de cálculo.",
    image: "/previews/cash_sessions_preview.webp",
    imageMobile: "/previews/cash_sessions_preview_mobile.webp",
  },
  {
    id: "appointments",
    label: "Agenda de Citas",
    icon: Calendar,
    title: "Cero cruces de horario",
    description:
      "Tus clientes reservan en línea y recibes notificaciones al instante.",
    image: "/previews/agenda_preview.webp",
    imageMobile: "/previews/agenda_preview_mobile.webp",
  },
  {
    id: "commissions",
    label: "Comisiones",
    icon: DollarSign,
    title: "Liquidación automática por especialista",
    description:
      "Calcula cuánto se le debe a cada miembro del equipo y su saldo pendiente.",
    image: "/previews/reports_payroll_preview.webp",
    imageMobile: "/previews/reports_payroll_preview_mobile.webp",
  },
];

export function ProductPreviewSection() {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const current = TABS.find((t) => t.id === activeTab);
  const hasMobilePreview = Boolean(current.imageMobile);

  // Precarga las imágenes según el dispositivo para evitar parpadeos al cambiar de tab
  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    TABS.forEach((tab) => {
      const src = isMobile ? (tab.imageMobile ?? tab.image) : tab.image;
      if (!src) return;
      const img = new Image();
      img.src = src;
    });
  }, []);

  return (
    <section className="relative pt-16 sm:pt-24 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8 sm:mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Vista previa
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3 sm:mb-4">
            Conoce Razoryy por dentro
          </h2>
          <p className="text-sm sm:text-lg text-slate-400 max-w-xl mx-auto">
            Una interfaz limpia y rápida pensada para el ritmo diario de tu
            local.
          </p>
        </div>

        {/* Selector de pestañas */}
        <div
          role="tablist"
          aria-label="Vistas del producto"
          className="flex flex-wrap justify-center gap-2 mb-6 sm:mb-8"
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                    : "bg-slate-900/70 text-slate-400 border border-white/10 hover:text-white hover:border-white/20"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Marco adaptable: teléfono en móvil (si hay imageMobile) y ventana en desktop */}
        <div
          className={`mx-auto border border-white/10 bg-slate-900/80 backdrop-blur-md shadow-2xl shadow-black/40 transition-all duration-300 ${
            hasMobilePreview
              ? "max-w-85 rounded-4xl p-2.5 sm:max-w-none sm:rounded-2xl sm:p-4"
              : "w-full rounded-2xl p-2.5 sm:p-4"
          }`}
        >
          {/* Barra superior móvil (solo cuando muestra captura vertical) */}
          {hasMobilePreview && (
            <div className="flex sm:hidden items-center justify-center pt-1 pb-2.5">
              <span className="h-1.5 w-16 rounded-full bg-white/15" />
            </div>
          )}

          {/* Barra superior tipo ventana */}
          <div
            className={`${
              hasMobilePreview ? "hidden sm:flex" : "flex"
            } items-center justify-between px-2 sm:px-3 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 border-b border-white/10`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            </div>
            <span className="text-[11px] sm:text-xs text-slate-500">
              app.razoryy.com
            </span>
            <div className="w-8 sm:w-10" />
          </div>

          {current.image ? (
            <div
              key={activeTab}
              className={`w-full overflow-hidden bg-slate-950 animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out ${
                hasMobilePreview
                  ? "rounded-[1.4rem] sm:rounded-xl"
                  : "rounded-xl"
              }`}
            >
              <picture className="block w-full">
                {current.imageMobile && (
                  <source
                    media="(max-width: 639px)"
                    srcSet={current.imageMobile}
                  />
                )}
                <img
                  src={current.image}
                  alt={current.title}
                  className={
                    hasMobilePreview
                      ? "w-full h-auto block sm:aspect-video sm:object-cover sm:object-top"
                      : "w-full aspect-video object-cover object-top"
                  }
                />
              </picture>
            </div>
          ) : (
            <div
              key={activeTab}
              className="aspect-video w-full rounded-xl border border-dashed border-white/15 bg-slate-950/70 flex flex-col items-center justify-center p-6 text-center animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out"
            >
              <ImageIcon className="w-10 h-10 text-indigo-400/60 mb-3" />
              <p className="text-sm font-semibold text-white">
                {current.title}
              </p>
              <p className="text-xs text-slate-400 max-w-md mt-1">
                {current.description}
              </p>
              <span className="mt-4 text-[11px] font-mono text-indigo-300/70 bg-indigo-500/10 px-2.5 py-1 rounded-md">
                TODO: Añadir captura de {current.label}
              </span>
            </div>
          )}
        </div>

        {/* Contexto de la pestaña activa */}
        {current.image && (
          <div
            key={`caption-${activeTab}`}
            className="mt-5 text-center max-w-lg mx-auto px-2 animate-in fade-in duration-300"
          >
            <p className="text-sm sm:text-base font-semibold text-white">
              {current.title}
            </p>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {current.description}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
