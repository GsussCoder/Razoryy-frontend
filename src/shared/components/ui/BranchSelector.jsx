import { Building2 } from "lucide-react";
import { useBranch } from "../../../contexts/BranchContext";

/**
 * Muestra la sucursal activa. Si el usuario puede cambiarla (ADMIN con varias sucursales, o un usuario cuya
 * sucursal no se pudo deducir) se convierte en un selector; si no, es solo una etiqueta.
 */
export default function BranchSelector({ className = "" }) {
  const { branch, branches, branchId, setBranchId, canSwitchBranch, needsBranchSelection, isResolving } = useBranch();

  if (isResolving && !branches.length) return null;
  if (!branches.length) return null;

  const base =
    "inline-flex items-center gap-2 rounded-xl border bg-slate-900/70 px-3 py-2 text-sm text-slate-200";

  if (!canSwitchBranch) {
    return (
      <span className={`${base} border-slate-800 ${className}`}>
        <Building2 className="h-4 w-4 text-slate-500" />
        <span className="truncate">{branch?.name ?? "Sin sucursal"}</span>
      </span>
    );
  }

  return (
    <label
      className={`${base} ${needsBranchSelection ? "border-amber-500/50 ring-2 ring-amber-500/20" : "border-slate-800"} ${className}`}
    >
      <Building2 className="h-4 w-4 text-slate-500" />
      <span className="sr-only">Sucursal</span>
      <select
        value={branchId ?? ""}
        onChange={(e) => setBranchId(e.target.value || null)}
        className="cursor-pointer bg-transparent pr-1 text-sm text-slate-200 focus:outline-none"
      >
        {!branchId && (
          <option value="" className="bg-slate-900">
            Elige una sucursal…
          </option>
        )}
        {branches.map((b) => (
          <option key={b.id} value={b.id} className="bg-slate-900">
            {b.name}
          </option>
        ))}
      </select>
    </label>
  );
}
