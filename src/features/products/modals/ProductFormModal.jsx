import { useState, useEffect } from "react";
import { useProducts } from "../hooks/useProducts";
import { useBranding } from "../../../contexts/BrandingContext";
import Modal from "../../../shared/components/ui/Modal";

export default function ProductFormModal({
  isOpen,
  onClose,
  onSuccess,
  productToEdit,
}) {
  const { createProduct, updateProduct } = useProducts();
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    productName: "",
    description: "",
    price: "",
  });

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        productName: productToEdit.productName ?? productToEdit.name ?? "",
        description: productToEdit.description || "",
        price: productToEdit.price ?? "",
      });
    } else {
      setFormData({
        productName: "",
        description: "",
        price: "",
      });
    }
  }, [productToEdit, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      productName: formData.productName.trim(),
      description: formData.description.trim(),
      price: Number(formData.price) || 0,
    };

    try {
      if (productToEdit) {
        await updateProduct(productToEdit.id, payload);
      } else {
        await createProduct(payload);
      }
      onSuccess?.();
      onClose();
    } catch {
      // El toast de error ya se muestra desde el hook
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={productToEdit ? "Editar Producto" : "Nuevo Producto"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Nombre del producto
          </label>
          <input
            type="text"
            name="productName"
            placeholder="Ej. Cera Mate Profesional 100g"
            value={formData.productName}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-white/10 bg-slate-800/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-white/30"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Descripción{" "}
            <span className="text-xs font-normal text-slate-500">
              (opcional)
            </span>
          </label>
          <textarea
            name="description"
            placeholder="Detalles breves del producto..."
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="w-full resize-none rounded-xl border border-white/10 bg-slate-800/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-white/30"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">
            Precio (COP)
          </label>
          <input
            type="number"
            name="price"
            placeholder="35000"
            value={formData.price}
            onChange={handleChange}
            required
            min="0"
            step="100"
            className="w-full rounded-xl border border-white/10 bg-slate-800/80 px-3.5 py-2.5 text-sm tabular-nums text-white placeholder-slate-500 outline-none transition-colors focus:border-white/30"
          />
          <p className="mt-1.5 text-xs text-slate-500">
            El stock se gestiona de forma independiente por cada sucursal.
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 8px 20px -6px color-mix(in srgb, ${primaryColor} 45%, transparent)`,
            }}
            className="flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? "Guardando..."
              : productToEdit
                ? "Actualizar"
                : "Crear producto"}
          </button>
        </div>
      </form>
    </Modal>
  );
}