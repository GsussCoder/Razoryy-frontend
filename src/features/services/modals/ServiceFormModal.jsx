import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  Clock3,
  Loader2,
  Scissors,
} from "lucide-react";
import { useBranding } from "../../../contexts/BrandingContext";
import { useServices } from "../hooks/useServices";
import { useBranches } from "../../branches/hooks/useBranches";
import Modal from "../../../shared/components/ui/Modal";

const INITIAL_FORM = {
  nameService: "",
  branchId: "",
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
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const { createService, updateService } = useServices();

  const {
    branches = [],
    isLoading: loadingBranches,
    error: branchesError,
    refetch: refetchBranches,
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
        branchId: String(
          serviceToEdit.branchId ?? serviceToEdit.branch?.id ?? "",
        ),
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
    setFormData((prev) => ({ ...prev, [name]: value }));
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
      branchId: Number(formData.branchId) || formData.branchId,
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
    "w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50";

  const labelClass = "mb-1.5 block text-xs font-medium text-slate-300";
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
          <div className="relative">
            <Scissors className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="service-name"
              type="text"
              name="nameService"
              value={formData.nameService}
              onChange={handleChange}
              placeholder="Corte clásico"
              className={`${inputClass} pl-10`}
              required
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Sucursal */}
        <div>
          <label htmlFor="branchId" className={labelClass}>
            Sucursal
          </label>

          {branchesError ? (
            <div className="flex items-center justify-between rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Error al cargar sucursales
              </span>
              <button
                type="button"
                onClick={refetchBranches}
                className="cursor-pointer font-semibold underline hover:text-rose-200"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <select
                  id="branchId"
                  name="branchId"
                  value={formData.branchId}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting || loadingBranches || !hasBranches}
                  className={`${inputClass} pl-10`}
                >
                  <option value="" className="bg-slate-900 text-slate-400">
                    {loadingBranches
                      ? "Cargando sucursales..."
                      : hasBranches
                        ? "Selecciona una sucursal"
                        : "No hay sucursales activas"}
                  </option>
                  {activeBranches.map((branch) => (
                    <option
                      key={branch.id}
                      value={branch.id}
                      className="bg-slate-900 text-white"
                    >
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>

              {!loadingBranches && !hasBranches && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  Debes tener al menos una sucursal activa para crear servicios.
                </p>
              )}
            </>
          )}
        </div>

        {/* Descripción */}
        <div>
          <label htmlFor="service-description" className={labelClass}>
            Descripción <span className="text-slate-500">(opcional)</span>
          </label>
          <textarea
            id="service-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe brevemente qué incluye el servicio..."
            rows={3}
            className={`${inputClass} resize-y`}
            disabled={isSubmitting}
          />
        </div>

        {/* Precio y duración */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="service-price" className={labelClass}>
              Precio (COP)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                $
              </span>
              <input
                id="service-price"
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="100"
                placeholder="15000"
                className={`${inputClass} pl-8 tabular-nums`}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div>
            <label htmlFor="service-duration" className={labelClass}>
              Duración (minutos)
            </label>
            <div className="relative">
              <Clock3 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="service-duration"
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                min="2"
                max="180"
                step="1"
                className={`${inputClass} pl-10 tabular-nums`}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end sm:gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={
              isSubmitting ||
              loadingBranches ||
              !hasBranches ||
              !formData.branchId
            }
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 10px 25px -5px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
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