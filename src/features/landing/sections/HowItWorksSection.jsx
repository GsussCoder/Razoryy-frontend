import { CalendarCheck, Sparkles, Store, Users } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: Store,
    title: "Crea tu negocio",
    description:
      "Regístrate en menos de 2 minutos y configura tu horario, sucursal y servicios.",
  },
  {
    number: "02",
    icon: Users,
    title: "Agrega tu equipo",
    description:
      "Asigna especialistas, asigna su sucursal y establece sus porcentajes de comisión.",
  },
  {
    number: "03",
    icon: CalendarCheck,
    title: "Controla todo en vivo",
    description:
      "Recibe citas, abre y cierra caja y consulta tus ganancias reales desde cualquier dispositivo.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            En 3 pasos
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Empieza a operar en minutos
          </h2>
          <p className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto">
            Sin instalaciones complicadas ni curvas de aprendizaje largas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="relative rounded-2xl p-6 sm:p-8 bg-slate-900/60 backdrop-blur-md border border-white/10 hover:border-indigo-500/40 transition-all"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <step.icon className="w-6 h-6" />
                </div>
                <span className="text-3xl font-extrabold text-white/10">
                  {step.number}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}