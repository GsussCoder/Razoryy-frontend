/** Bloque explicativo al inicio de cada reporte (mismo estilo que el de Atribución). */
export default function ReportIntro({ icon: Icon, title, children }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800">
          <Icon className="h-4 w-4 text-slate-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">{children}</p>
        </div>
      </div>
    </div>
  );
}
