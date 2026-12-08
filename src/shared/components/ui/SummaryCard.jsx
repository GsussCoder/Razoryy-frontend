export default function SummaryCard({
  icon: Icon,
  label,
  value,
  subtitle,
  color = "slate",
  accentColor,
}) {
  const colors = {
    indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    slate: "bg-white/5 text-slate-300 border-white/10",
  };

  const iconStyle = accentColor
    ? {
        color: accentColor,
        backgroundColor: `color-mix(in srgb, ${accentColor} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${accentColor} 28%, transparent)`,
      }
    : undefined;

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/90 p-5 shadow-xl backdrop-blur-xl transition-colors hover:border-white/20">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-slate-400">{label}</p>

        <span
          style={iconStyle}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
            accentColor ? "" : colors[color] || colors.slate
          }`}
        >
          <Icon className="h-4.5 w-4.5" />
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-white sm:text-3xl">
        {value}
      </p>

      {subtitle && (
        <p className="mt-1.5 text-xs text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}