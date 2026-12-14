import { useEffect, useState } from "react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

const texts = [
  "SALÓN DE BARBERÍA",
  "SALÓN DE SPA",
  "SALÓN DE BELLEZA",
  "SALÓN DE UÑAS",
];

export function HeroSection() {
  const [textIndex, setTextIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let timeoutId;
    const intervalId = setInterval(() => {
      setVisible(false);
      timeoutId = setTimeout(() => {
        setTextIndex((prev) => (prev + 1) % texts.length);
        setVisible(true);
      }, 400);
    }, 3500);

    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, []);

  return (
    <section
      id="hero-section"
      className="pt-32 sm:pt-36 pb-8 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Columna Izquierda: Copy + CTAs */}
        <div className="lg:col-span-7 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-6 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs sm:text-sm font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            Diseñado para negocios de belleza y cuidado personal
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1] mb-4">
            Gestiona tu negocio de forma profesional
          </h1>

          {/* Texto rotativo */}
          <div className="h-10 sm:h-12 flex items-center justify-center lg:justify-start mb-6 overflow-hidden">
            <span
              className={`text-xl sm:text-3xl font-extrabold bg-linear-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent transition-all duration-400 ${
                visible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-3"
              }`}
            >
              {texts[textIndex]}
            </span>
          </div>

          <p className="text-base sm:text-lg text-slate-400 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Deja de llevar notas mentales de tus finanzas. Obtén el control
            total de tu local con{" "}
            <span className="text-white font-semibold">Razoryy</span> y gestiona
            todo tu negocio de forma automática e instantánea.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-6">
            <a
              href="/register"
              className="px-7 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/30"
            >
              Prueba gratis 15 días
              <ArrowRight className="w-5 h-5" />
            </a>
            <a
              href="/login"
              className="px-7 py-3.5 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl border border-white/10 inline-flex items-center justify-center transition-colors"
            >
              Ya uso Razoryy
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 15 días
              gratis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Sin tarjeta
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Soporte
              incluido
            </span>
          </div>
        </div>

        {/* Columna Derecha: Tarjetas Bento */}
        <div className="lg:col-span-5 relative">
          <div className="absolute -inset-4 rounded-3xl bg-indigo-500/15 blur-2xl" />
          <div className="relative grid grid-cols-2 gap-4">
            {/* Tarjeta Principal de Caja */}
            <div className="col-span-2 rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">
                  Caja del día
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  <TrendingUp className="w-3 h-3" /> +24%
                </span>
              </div>
              <p className="text-3xl font-bold text-white mb-4">$1.280.000</p>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-linear-to-r from-indigo-500 to-cyan-400" />
              </div>
              <p className="text-xs text-slate-400 mt-2">
                80% de tu meta diaria alcanzada
              </p>
            </div>

            {/* Tarjeta Cita en Vivo */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-4 shadow-xl">
              <Calendar className="w-5 h-5 text-indigo-400 mb-3" />
              <p className="text-xs text-slate-400">Próxima cita</p>
              <p className="text-sm font-semibold text-white mt-0.5">
                Corte + Barba
              </p>
              <p className="text-xs text-indigo-300 mt-1">Hoy · 4:00 PM</p>
            </div>

            {/* Tarjeta Equipo */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-4 shadow-xl">
              <Users className="w-5 h-5 text-cyan-400 mb-3" />
              <p className="text-xs text-slate-400">Equipo activo</p>
              <p className="text-sm font-semibold text-white mt-0.5">
                5 especialistas
              </p>
              <p className="text-xs text-emerald-400 mt-1">Comisiones al día</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
