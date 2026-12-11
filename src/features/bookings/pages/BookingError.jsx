// BookingError.jsx
import { AlertCircle, ArrowLeft } from "lucide-react";

export function BookingError() {
  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 overflow-hidden">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-125 w-225 rounded-full bg-rose-600/10 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-7 text-center space-y-4 shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8 text-rose-400" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-white mb-1.5">
            Página no encontrada
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            El enlace que usaste no corresponde a ningún negocio activo. Verifica la dirección e inténtalo de nuevo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>
      </div>
    </div>
  );
}