import { CheckCircle } from "lucide-react";

export default function ProgressBar({ step, total = 2 }) {
  return (
    <div className="mb-7">
      <div className="flex items-center gap-2 mb-2">
        {Array.from({ length: total }, (_, i) => i + 1).map((s) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
                s < step
                  ? "bg-indigo-600 text-white"
                  : s === step
                    ? "bg-indigo-600 text-white ring-4 ring-indigo-500/20"
                    : "bg-slate-800 border border-white/10 text-slate-400"
              }`}
            >
              {s < step ? <CheckCircle className="w-4 h-4" /> : s}
            </div>
            {s < total && (
              <div
                className={`h-0.5 flex-1 rounded-full transition-colors ${
                  s < step ? "bg-indigo-500" : "bg-white/10"
                }`}
              />
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Paso {step} de {total}
      </p>
    </div>
  );
}
