export function QuickActions({ actions = [], title = "Acciones rápidas" }) {
  if (actions.length === 0) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/90 p-4 shadow-xl backdrop-blur-xl lg:p-5">
      <h3 className="mb-3 text-sm font-semibold text-slate-300">{title}</h3>
      <div className="flex gap-2 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch] snap-x snap-mandatory lg:flex-col lg:overflow-visible lg:pb-0 lg:snap-none">
        {actions.map((action, idx) => (
          <button
            key={idx}
            onClick={action.onClick}
            className="flex shrink-0 snap-start items-center gap-3 rounded-xl border border-white/5 bg-slate-950/50 px-4 py-3 text-left transition-colors hover:border-white/10 hover:bg-white/5 lg:w-full lg:shrink lg:whitespace-normal"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/5 bg-slate-900/80">
              <action.icon
                className={`h-4 w-4 ${action.iconColor || "text-slate-400"}`}
              />
            </div>
            <span className="whitespace-nowrap text-sm font-medium text-slate-200 lg:whitespace-normal">
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
