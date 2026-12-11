import { Check } from "lucide-react";

const STEPS = [
  { n: 1, label: "Sucursal" },
  { n: 2, label: "Servicios" },
  { n: 3, label: "Profesional" },
  { n: 4, label: "Horario" },
  { n: 5, label: "Tus datos" },
];

export function BookingProgress({ current }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md px-3 py-4 sm:px-6">
      <div className="flex items-center justify-between w-full">
        {STEPS.map((step, idx) => {
          const done = current > step.n;
          const active = current === step.n;

          return (
            <div
              key={step.n}
              className={`flex items-center ${idx < STEPS.length - 1 ? "flex-1" : ""}`}
            >
              {/* Círculo y etiqueta */}
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums transition-all duration-300 ${
                    done
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                      : active
                        ? "bg-indigo-500/15 border border-indigo-400 text-indigo-300 ring-4 ring-indigo-500/10"
                        : "bg-slate-950/80 border border-white/10 text-slate-500"
                  }`}
                >
                  {done ? <Check className="w-4 h-4 stroke-[2.5]" /> : step.n}
                </div>

                <span
                  className={`text-[10px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "text-white font-semibold"
                      : done
                        ? "text-indigo-400"
                        : "text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {/* Línea conectora */}
              {idx < STEPS.length - 1 && (
                <div className="flex-1 h-0.5 mx-1.5 sm:mx-2.5 -mt-5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      done
                        ? "w-full bg-linear-to-r from-indigo-500 to-cyan-400"
                        : "w-0"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}