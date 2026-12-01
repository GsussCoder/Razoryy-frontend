import { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  Globe,
  Loader2,
  MapPin,
  Plus,
} from "lucide-react";
import { useCreateBranch } from "../hooks/useCreateBranch";
import { useBranding } from "../../../contexts/BrandingContext";
import Modal from "../../../shared/components/ui/Modal";

const createInitialForm = () => ({
  name: "",
  locationData: {
    country: "",
    state: "",
    city: "",
    address: "",
  },
});

const inputClass =
  "w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-white/30 focus:bg-slate-950/80 focus:ring-2 focus:ring-white/10 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "mb-1.5 block text-xs font-medium text-slate-300";

export function BranchCreateModal({ isOpen, onClose, onSuccess }) {
  const { branding } = useBranding();
  const { creating, createBranch } = useCreateBranch();

  const [formData, setFormData] = useState(createInitialForm);
  const [submitError, setSubmitError] = useState(null);

  const primaryColor = branding?.primaryColor || "#4f46e5";

  useEffect(() => {
    if (!isOpen) {
      setFormData(createInitialForm());
      setSubmitError(null);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "name") {
      setFormData((prev) => ({
        ...prev,
        name: value,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      locationData: {
        ...prev.locationData,
        [name]: value,
      },
    }));
  };

  const resetForm = () => {
    setFormData(createInitialForm());
    setSubmitError(null);
  };

  const handleClose = () => {
    if (creating) return;
    resetForm();
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (creating) return;

    const payload = {
      name: formData.name.trim(),
      locationData: {
        country: formData.locationData.country.trim(),
        state: formData.locationData.state.trim(),
        city: formData.locationData.city.trim(),
        address: formData.locationData.address.trim(),
      },
    };

    if (!payload.name || !payload.locationData.address) {
      setSubmitError("Completa el nombre y la dirección de la sucursal.");
      return;
    }

    setSubmitError(null);

    try {
      await createBranch(payload);
      resetForm();
      await onSuccess?.();
      onClose?.();
    } catch (err) {
      console.error("Error al crear la sucursal:", err);
      setSubmitError(
        err?.response?.data?.message ||
          err?.message ||
          "No se pudo crear la sucursal. Intenta de nuevo.",
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nueva sucursal"
      subtitle="Registra una nueva sede y su ubicación para empezar a operar."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Error de envío */}
        {submitError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <p className="min-w-0 flex-1 wrap-break-word">{submitError}</p>
          </div>
        )}

        {/* Nombre de la sucursal */}
        <div>
          <label htmlFor="branch-name" className={labelClass}>
            Nombre de la sucursal
          </label>

          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="branch-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`${inputClass} pl-10`}
              placeholder="Sucursal Centro"
              required
              disabled={creating}
            />
          </div>
        </div>

        {/* Sección de ubicación */}
        <div className="space-y-3.5 border-t border-white/10 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Ubicación
          </p>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="branch-country" className={labelClass}>
                País
              </label>

              <div className="relative">
                <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="branch-country"
                  type="text"
                  name="country"
                  value={formData.locationData.country}
                  onChange={handleChange}
                  className={`${inputClass} pl-10`}
                  placeholder="Colombia"
                  required
                  disabled={creating}
                />
              </div>
            </div>

            <div>
              <label htmlFor="branch-state" className={labelClass}>
                Departamento / Estado
              </label>

              <input
                id="branch-state"
                type="text"
                name="state"
                value={formData.locationData.state}
                onChange={handleChange}
                className={inputClass}
                placeholder="Sucre"
                required
                disabled={creating}
              />
            </div>
          </div>

          {/* Ciudad */}
          <div>
            <label htmlFor="branch-city" className={labelClass}>
              Ciudad
            </label>

            <input
              id="branch-city"
              type="text"
              name="city"
              value={formData.locationData.city}
              onChange={handleChange}
              className={inputClass}
              placeholder="Sincelejo"
              required
              disabled={creating}
            />
          </div>

          {/* Dirección */}
          <div>
            <label htmlFor="branch-address" className={labelClass}>
              Dirección
            </label>

            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="branch-address"
                type="text"
                name="address"
                value={formData.locationData.address}
                onChange={handleChange}
                className={`${inputClass} pl-10`}
                placeholder="Calle 20 # 15 - 30"
                required
                disabled={creating}
              />
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={creating}
            className="w-full cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={creating}
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 10px 25px -5px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {creating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creando...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Crear sucursal
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}