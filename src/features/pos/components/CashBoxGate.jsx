import { BoxSelect, Loader2, Plus } from "lucide-react";
import BranchSelector from "../../../shared/components/ui/BranchSelector";
import { useBranding } from "../../../contexts/BrandingContext";

export default function CashBoxGate({ state, canOperate, onOpen, error }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  if (state === "loading") {
    return (
      <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-sm text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin" />
        Preparando el punto de venta…
      </div>
    );
  }

  if (state === "no-branch") {
    return (
      <div className="space-y-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8 text-center">
        <p className="text-sm text-amber-100">Elige la sucursal en la que vas a cobrar.</p>
        <div className="flex justify-center">
          <BranchSelector />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-800/80">
        <BoxSelect className="h-7 w-7 text-slate-400" />
      </div>
      <h2 className="text-lg font-semibold text-white">El punto de venta está bloqueado</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
        No hay una caja abierta en esta sucursal, así que todavía no se pueden registrar cobros.
        {canOperate ? " Abre la caja para continuar." : " Pide a un cajero o administrador que abra la caja."}
      </p>
      {error && <p className="mt-2 text-xs text-amber-400">{error}</p>}
      {canOperate && (
        <button
          type="button"
          onClick={onOpen}
          style={{ backgroundColor: primaryColor }}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 shadow-md"
        >
          <Plus className="h-4 w-4" />
          Abrir caja
        </button>
      )}
    </div>
  );
}