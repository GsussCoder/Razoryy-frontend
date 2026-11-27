import { useEffect, useMemo, useState } from "react";
import { Building2, Loader2, AlertCircle } from "lucide-react";
import { useServices } from "../hooks/useServices";
import { useBranches } from "../../branches/hooks/useBranches";
import Modal from "../../../components/ui/Modal";

const INITIAL_FORM = {
  nameService: "",
  description: "",
  price: "",
  duration: 30,
};

export default function ServiceFormModal({
  isOpen,
  onClose,
  onSuccess,
  serviceToEdit,
}) {
  const { createService, updateService } = useServices();

  const {
    branches,
    isLoading: loadingBranches,
    error: branchesError,
    refetch,
  } = useBranches();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeBranches = useMemo(
    () =>
      branches.filter((branch) => branch.isActive ?? branch.active ?? false),
    [branches],
  );

  useEffect(() => {
    if (!isOpen) return;

    if (serviceToEdit) {
      setFormData({
        nameService: serviceToEdit.nameService || "",
        description: serviceToEdit.description || "",
        price: serviceToEdit.price ?? "",
        duration: serviceToEdit.duration ?? 30,
      });
    } else {
      setFormData(INITIAL_FORM);
    }
  }, [serviceToEdit, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClose = () => {
    if (isSubmitting) return;

    setFormData(INITIAL_FORM);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.branchId) return;

    const payload = {
      nameService: formData.nameService.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      duration: Number(formData.duration),
    };

    setIsSubmitting(true);

    try {
      if (serviceToEdit) {
        await updateService(serviceToEdit.id, payload);
      } else {
        await createService(payload);
      }

      setFormData(INITIAL_FORM);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Error al guardar el servicio:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-300";

  const hasBranches = activeBranches.length > 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={serviceToEdit ? "Editar servicio" : "Nuevo servicio"}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre */}
        <div>
          <label htmlFor="service-name" className={labelClass}>
            Nombre del servicio
          </label>

          <input
            id="service-name"
            type="text"
            name="nameService"
            value={formData.nameService}
            onChange={handleChange}
            placeholder="Corte clásico"
            className={inputClass}
            required
            disabled={isSubmitting}
          />
        </div>

        

        {/* Descripción */}
        <div>
          <label htmlFor="service-description" className={labelClass}>
            Descripción
          </label>

          <textarea
            id="service-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe brevemente el servicio..."
            rows={3}
            className={`${inputClass} resize-y`}
            disabled={isSubmitting}
          />
        </div>

        {/* Precio y duración */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="service-price" className={labelClass}>
              Precio del servicio
            </label>

            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                $
              </span>

              <input
                id="service-price"
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="15000"
                className={`${inputClass} pl-7`}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div>
            <label htmlFor="service-duration" className={labelClass}>
              Duración (minutos)
            </label>

            <input
              id="service-duration"
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              min="2"
              max="180"
              step="1"
              className={inputClass}
              required
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-2 border-t border-slate-700/70 pt-4 sm:flex-row sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="w-full rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-600 disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={isSubmitting || loadingBranches || !hasBranches}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Guardando...
              </>
            ) : serviceToEdit ? (
              "Guardar cambios"
            ) : (
              "Crear servicio"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
