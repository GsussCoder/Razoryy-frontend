import { useState } from "react";
import { Calendar, DollarSign, ImageIcon, LayoutDashboard, Sparkles } from "lucide-react";

const TABS = [
  {
    id: "dashboard",
    label: "Caja y Finanzas",
    icon: LayoutDashboard,
    title: "Control total de tu caja diaria",
    description:
      "Visualiza ingresos, egresos y cierre de caja en tiempo real sin hojas de cálculo.",
    // TODO: Agregar ruta de imagen real cuando tengas la captura, ej: "/previews/dashboard.png"
    image: null,
  },
  {
    id: "appointments",
    label: "Agenda de Citas",
    icon: Calendar,
    title: "Cero cruces de horario",
    description:
      "Tus clientes reservan en línea y recibes notificaciones al instante.",
    // TODO: Agregar ruta de imagen real, ej: "/previews/citas.png"
    image: null,
  },
  {
    id: "commissions",
    label: "Comisiones",
    icon: DollarSign,
    title: "Liquidación automática por especialista",
    description:
      "Calcula cuánto produjo cada miembro del equipo y registra bonos o deducciones.",
    // TODO: Agregar ruta de imagen real, ej: "/previews/comisiones.png"
    image: null,
  },
];

export function ProductPreviewSection() {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const current = TABS.find((t) => t.id === activeTab);

  return (
    <section className="relative pt-24 pb-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Vista previa
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Conoce Razoryy por dentro
          </h2>
          <p className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto">
            Una interfaz limpia y rápida pensada para el ritmo diario de tu local.
          </p>
        </div>

        {/* Selector de pestañas */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                    : "bg-slate-900/70 text-slate-400 border border-white/10 hover:text-white hover:border-white/20"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Marco de la captura */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-md p-3 sm:p-4 shadow-2xl shadow-black/40">
          {/* Barra superior tipo ventana */}
          <div className="flex items-center justify-between px-3 pb-3 mb-3 border-b border-white/10">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            </div>
            <span className="text-xs text-slate-500">app.razoryy.com</span>
            <div className="w-10" />
          </div>

          {current.image ? (
            <img
              src={current.image}
              alt={current.title}
              className="w-full rounded-xl object-cover"
            />
          ) : (
            /* TODO: Reemplazar este bloque cuando agregues las capturas reales */
            <div className="aspect-video w-full rounded-xl border border-dashed border-white/15 bg-slate-950/70 flex flex-col items-center justify-center p-6 text-center">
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
      </div>
    </section>
  );
}