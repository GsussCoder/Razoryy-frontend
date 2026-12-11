import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";
import { parseMoneyInput } from "../../../../lib/format";
import { useBranding } from "../../../../contexts/BrandingContext";

export default function OpenBoxModal({
  isOpen,
  onClose,
  onConfirm,
  branchName,
  isSubmitting = false,
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setValue("");
      setError("");
    }
  }, [isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const amount = value === "" ? 0 : parseMoneyInput(value);
    if (!Number.isFinite(amount) || amount < 0) {
      setError("Ingresa un monto válido (0 o mayor).");
      return;
    }
    try {
      await onConfirm(amount);
      onClose();
    } catch {
      // el hook ya mostró el error; el modal queda abierto
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title="Abrir caja"
      subtitle={branchName ? `Sucursal: ${branchName}` : undefined}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="opening-cash"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
          >
            Efectivo inicial{" "}
            <span className="font-normal lowercase text-slate-500">
              (opcional)
            </span>
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
              $
            </span>
            <input
              id="opening-cash"
              type="number"
              inputMode="numeric"
              min="0"
              step="any"
              autoFocus
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError("");
              }}
              disabled={isSubmitting}
              placeholder="0"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-8 pr-4 text-sm text-white placeholder:text-slate-600 transition focus:outline-none disabled:opacity-50"
              onFocus={(e) => {
                e.target.style.borderColor = primaryColor;
                e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Dinero que ya está en el cajón al empezar. Si lo dejas vacío se
            registra $0.
          </p>
          {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50 sm:flex-1"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{ backgroundColor: primaryColor }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 sm:flex-1"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Abrir caja
          </button>
        </div>
      </form>
    </Modal>
  );
}
