import { ArrowLeft, ChevronRight, Users, MapPin } from "lucide-react";

function Avatar({ name = "Profesional" }) {
  const initials = name
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const gradients = [
    "from-indigo-500 to-violet-500",
    "from-violet-500 to-fuchsia-500",
    "from-cyan-500 to-indigo-500",
    "from-emerald-500 to-cyan-500",
  ];

  const gradient = gradients[name.charCodeAt(0) % gradients.length];

  return (
    <div
      className={`w-12 h-12 rounded-xl bg-linear-to-br ${gradient} flex items-center justify-center font-bold text-white text-sm shadow-md shrink-0`}
    >
      {initials}
    </div>
  );
}

export function SelectSpecialist({
  employees = [],
  selectedEmployee,
  onSelect,
  onBack,
  branch,
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            Elige al profesional
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            ¿Con quién deseas agendar tu atención?
          </p>
        </div>

        {branch && (
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium bg-indigo-500/10 border border-indigo-500/25 text-indigo-300">
            <MapPin className="w-3 h-3" />
            {branch.name}
          </span>
        )}
      </div>

      {employees.length > 0 ? (
        <div className="space-y-2.5">
          {employees.map((employee) => {
            const isSelected = selectedEmployee?.id === employee.id;

            return (
              <button
                key={employee.id}
                type="button"
                onClick={() => onSelect(employee)}
                className={`group w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left cursor-pointer ${
                  isSelected
                    ? "border-indigo-500/60 bg-indigo-500/10 shadow-lg shadow-indigo-500/10"
                    : "border-white/10 bg-white/3 hover:border-white/20 hover:bg-white/[0.07]"
                }`}
              >
                <Avatar name={employee.name} />

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm sm:text-base truncate">
                    {employee.name}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Especialista disponible
                  </p>
                </div>

                {isSelected && (
                  <span className="text-xs font-medium text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-1 rounded-full shrink-0">
                    Seleccionado
                  </span>
                )}

                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                    isSelected ? "text-indigo-400" : "text-slate-500"
                  }`}
                />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-10 px-5 rounded-xl border border-white/10 bg-slate-950/60">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
            <Users className="w-6 h-6 text-slate-400" />
          </div>
          <p className="text-sm font-semibold text-white">
            No hay profesionales disponibles
          </p>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Esta sucursal todavía no tiene especialistas activos para reservas online.
          </p>
        </div>
      )}

      <div className="pt-3 border-t border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a servicios
        </button>
      </div>
    </div>
  );
}