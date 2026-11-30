import {
  Calendar,
  CheckCircle,
  DollarSign,
  MapPinned,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const FEATURES = [
  {
    icon: Users,
    title: "Control de Empleados",
    description:
      "Administra tu equipo, asigna servicios y controla el rendimiento de cada especialista.",
    accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    icon: DollarSign,
    title: "Pagos y Comisiones",
    description:
      "Registro automático de pagos y cálculo de comisiones para cada miembro del equipo.",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    icon: MapPinned,
    title: "Multi-sucursal",
    description:
      "Gestiona múltiples ubicaciones de tu negocio desde un solo panel centralizado.",
    accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  },
  {
    icon: CheckCircle,
    title: "Reportes Detallados",
    description:
      "Métricas claras de ingresos, egresos, citas y rendimiento real de tu local.",
    accent: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  },
  {
    icon: Calendar,
    title: "Reservación de Citas",
    description:
      "Sistema completo de reservas con agenda automática y gestión sin cruces de horario.",
    accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    icon: ShieldCheck,
    title: "Soporte Activo",
    description:
      "Acompañamiento directo con nuestro equipo en cualquier momento que lo necesites.",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="about-us"
      className="relative py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Columna Izquierda (Sticky ajustado al Header fijo) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Sobre Nosotros
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-6">
              ¿Qué es{" "}
              <span className="bg-linear-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                Razoryy
              </span>
              ?
            </h2>

            <p className="text-slate-400 text-base sm:text-lg mb-4 leading-relaxed">
              Razoryy es la plataforma de gestión diseñada exclusivamente para
              transformar el día a día de tu negocio estético.
            </p>
            <p className="text-slate-400 text-base sm:text-lg mb-8 leading-relaxed">
              Nacimos con el objetivo de eliminar las tareas administrativas
              pesadas, permitiéndote a ti y a tu equipo concentrarse en lo que
              mejor saben hacer: elevar el estilo de sus clientes.
            </p>

            {/* Tarjeta de Misión */}
            <div className="relative rounded-2xl p-5 bg-slate-900/80 backdrop-blur-md border border-white/10 overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-linear-to-b from-indigo-500 to-cyan-400" />
              <p className="text-indigo-400 font-semibold text-xs uppercase tracking-wider">
                Nuestra Misión
              </p>
              <p className="text-slate-200 font-medium mt-2 leading-relaxed text-sm sm:text-base">
                Impulsar el crecimiento de negocios independientes o ya
                posicionados mediante un sistema intuitivo y sin complicaciones.
              </p>
            </div>
          </div>

          {/* Columna Derecha: Grid de Características */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {FEATURES.map((feature, idx) => (
              <div
                key={idx}
                className="group rounded-2xl p-6 bg-slate-900/60 backdrop-blur-md border border-white/10 hover:border-indigo-500/40 hover:bg-slate-900/90 transition-all duration-300 hover:-translate-y-1 shadow-lg shadow-black/20"
              >
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-105 ${feature.accent}`}
                >
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}