import { useState } from "react";
import { Loader2, Building2, MapPin } from "lucide-react";
import { useCreateBranch } from "../hooks/useCreateBranch";
import Modal from "../../../components/ui/Modal";

const INITIAL_FORM = {
  name: "",
  locationData: {
    country: "",
    state: "",
    city: "",
    address: "",
  },
};

export function BranchCreateModal({ isOpen, onClose, onSuccess }) {
  const { creating, createBranch } = useCreateBranch();
  const [formData, setFormData] = useState(INITIAL_FORM);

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
    setFormData(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await createBranch({
        name: formData.name.trim(),
        locationData: {
          country: formData.locationData.country.trim(),
          state: formData.locationData.state.trim(),
          city: formData.locationData.city.trim(),
          address: formData.locationData.address.trim(),
        },
      });

      resetForm();
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Error al crear la sucursal:", err);
    }
  };

  const handleClose = () => {
    if (creating) return;

    resetForm();
    onClose();
  };

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-300";

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nueva sucursal"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre de la sucursal */}
        <div>
          <label htmlFor="branch-name" className={labelClass}>
            Nombre de la sucursal
          </label>

          <div className="relative">
            <Building2
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="branch-country" className={labelClass}>
              País
            </label>

            <input
              id="branch-country"
              type="text"
              name="country"
              value={formData.locationData.country}
              onChange={handleChange}
              className={inputClass}
              placeholder="Colombia"
              required
              disabled={creating}
            />
          </div>

          <div>
            <label htmlFor="branch-state" className={labelClass}>
              Estado / Departamento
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
            <MapPin
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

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

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-2 border-t border-slate-700/70 pt-4 sm:flex-row sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={creating}
            className="w-full rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-600 disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={creating}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {creating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creando...
              </>
            ) : (
              "Crear sucursal"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
