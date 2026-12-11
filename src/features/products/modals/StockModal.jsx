import { useState, useEffect } from "react";
import { Building2, Minus, Plus } from "lucide-react";
import { useBranding } from "../../../contexts/BrandingContext";
import Modal from "../../../shared/components/ui/Modal";

export default function StockModal({
  isOpen,
  onClose,
  product,
  branch,
  onSave,
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const [stock, setStock] = useState(0);

  useEffect(() => {
    if (product) {
      setStock(Number(product.stock) || 0);
    }
  }, [product, isOpen]);

  if (!product) return null;

  const adjustStock = (delta) => {
    setStock((prev) => Math.max(0, (Number(prev) || 0) + delta));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = Number(stock);
    if (Number.isNaN(parsed) || parsed < 0) return;
    onSave(parsed);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ajustar stock">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/5 p-3.5">
          <p className="text-sm font-semibold text-white">
            {product.productName ?? product.name}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-slate-400">
            <Building2 className="h-3.5 w-3.5" style={{ color: primaryColor }} />
            Sucursal:{" "}
            <span className="font-medium text-slate-200">{branch?.name}</span>
          </p>
        </div>

        <div>
          <label
            htmlFor="stock-input"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Cantidad disponible
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustStock(-1)}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Minus className="h-4 w-4" />
            </button>

            <input
              id="stock-input"
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-slate-800/80 px-3 text-center text-base font-bold tabular-nums text-white outline-none transition-colors focus:border-white/30"
              required
            />

            <button
              type="button"
              onClick={() => adjustStock(1)}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="submit"
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 8px 20px -6px color-mix(in srgb, ${primaryColor} 45%, transparent)`,
            }}
            className="flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110"
          >
            Guardar stock
          </button>
        </div>
      </form>
    </Modal>
  );
}