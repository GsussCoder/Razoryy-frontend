const TONES = {
  good: { classes: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300", dot: "bg-emerald-400" },
  bad: { classes: "border-rose-500/30 bg-rose-500/10 text-rose-300", dot: "bg-rose-400" },
  neutral: { classes: "border-slate-700 bg-slate-800 text-slate-400", dot: "bg-slate-500" },
};

/** Variación porcentual contra el periodo anterior. `inverse`: que baje sea bueno (p. ej. gastos). */
export function computeDelta(current, previous, inverse = false) {
  const cur = Number(current) || 0;
  const prev = Number(previous) || 0;
  if (prev === 0 && cur === 0) return { label: "Sin cambio", tone: "neutral", pct: 0 };
  if (prev === 0) return { label: "Nuevo", tone: cur > 0 !== inverse ? "good" : "bad", pct: null };
  const pct = ((cur - prev) / Math.abs(prev)) * 100;
  if (pct === 0) return { label: "Sin cambio", tone: "neutral", pct };
  const text = `${pct > 0 ? "+" : ""}${pct.toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`;
  return { label: text, tone: pct > 0 !== inverse ? "good" : "bad", pct };
}

export default function DeltaBadge({ current, previous, inverse = false }) {
  const { label, tone } = computeDelta(current, previous, inverse);
  const cfg = TONES[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums ${cfg.classes}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {label}
    </span>
  );
}
