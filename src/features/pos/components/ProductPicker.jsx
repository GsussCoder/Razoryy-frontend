import { useMemo, useState } from "react";
import { Loader2, Package, Search } from "lucide-react";
import { formatCurrency } from "../../../lib/format";
import { useBranding } from "../../../contexts/BrandingContext";

export default function ProductPicker({ items, inCart, isLoading, onAdd }) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? items.filter((p) => p.name.toLowerCase().includes(term)) : items;
  }, [items, search]);

  return (
    <div id="pos-product-picker" className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar producto por nombre…"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none"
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

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" /> Cargando inventario…
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => {
            const available = product.stock - (inCart[product.id] || 0);
            const soldOut = available <= 0;
            return (
              <button
                key={product.id}
                type="button"
                disabled={soldOut}
                onClick={() => onAdd(product)}
                className="flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-800/80 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Package className="h-4 w-4 text-indigo-400" />
                  {product.name}
                </span>
                <span className="text-lg font-bold tabular-nums text-emerald-400">{formatCurrency(product.price)}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                    product.stock <= 0
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                      : product.stock <= 3
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                  }`}
                >
                  {product.stock <= 0 ? "Sin stock" : `Stock: ${product.stock}`}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && <p className="col-span-full py-6 text-center text-sm text-slate-500">No se encontraron productos.</p>}
        </div>
      )}
    </div>
  );
}