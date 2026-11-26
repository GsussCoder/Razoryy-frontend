import { useMemo, useState } from "react";
import { Loader2, Building2, AlertCircle } from "lucide-react";
import { useRegisterEmployee } from "../hooks/useRegisterEmployee";
import { useBranches } from "../../branches/hooks/useBranches";
import Modal from "../../../components/ui/Modal";

const INITIAL_FORM = {
  name: "",
  number: "",
  email: "",
  password: "",
  payoutRate: 50,
  branchId: "",
};

export function EmployeeFormModal({ isOpen, onClose, onSuccess }) {
  const { register, registering } = useRegisterEmployee();
  const { branches, isLoading: loadingBranches, error: branchesError, refetch } = useBranches();
  const [formData, setFormData] = useState(INITIAL_FORM);

  const activeBranches = useMemo(
    () =>
      branches.filter((branch) => branch.isActive ?? branch.active ?? false),
    [branches],
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.branchId) return;

    try {
      const [firstName, ...lastNameParts] = formData.name.trim().split(/\s+/);

      await register({
        name: firstName,
        lastname: lastNameParts.join(" ") || firstName,
        number: formData.number,
        email: formData.email,
        password: formData.password,
        payoutRate: Number(formData.payoutRate),
        branchId: formData.branchId,
      });

      resetForm();
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Error al registrar el empleado:", err);
    }
  };

  const handleClose = () => {
    if (registering) return;

    resetForm();
    onClose();
  };

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-300";

  const hasAvailableBranches = activeBranches.length > 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nuevo barbero"
      size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="employee-name" className={labelClass}>
            Nombre completo
          </label>

          <input
            id="employee-name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={inputClass}
            placeholder="Juan Pérez"
            required
            disabled={registering}
          />
        </div>

        {/* Sucursal */}
        <div>
          <label htmlFor="employee-branch" className={labelClass}>
            Sucursal
          </label>

          <div className="relative">
            <Building2
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <select
              id="employee-branch"
              name="branchId"
              value={formData.branchId}
              onChange={handleChange}
              className={`${inputClass} appearance-none pl-10`}
              required
              disabled={registering || loadingBranches || !hasAvailableBranches}
            >
              <option value="">
                {loadingBranches
                  ? "Cargando sucursales..."
                  : "Selecciona una sucursal"}
              </option>

              {activeBranches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>

          {branchesError ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 text-rose-400">
                <AlertCircle size={14} />
                No se pudieron cargar las sucursales.
              </span>

              <button
                type="button"
                onClick={refetch}
                className="font-medium text-indigo-300 hover:text-indigo-200"
              >
                Reintentar
              </button>
            </div>
          ) : !loadingBranches && !hasAvailableBranches ? (
            <p className="mt-2 text-xs text-amber-400">
              No hay sucursales activas disponibles. Activa o registra una
              sucursal antes de crear un barbero.
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-500">
              Selecciona dónde trabajará este barbero.
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="employee-email" className={labelClass}>
            Email
          </label>

          <input
            id="employee-email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={inputClass}
            placeholder="juanperez@gmail.com"
            required
            disabled={registering}
          />
        </div>

        {/* Contraseña */}
        <div>
          <label htmlFor="employee-password" className={labelClass}>
            Contraseña
          </label>

          <input
            id="employee-password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={inputClass}
            placeholder="••••••••"
            required
            minLength={6}
            disabled={registering}
          />
        </div>

        {/* Número y comisión */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="employee-number" className={labelClass}>
              Número
            </label>

            <input
              id="employee-number"
              type="text"
              name="number"
              value={formData.number}
              onChange={handleChange}
              className={inputClass}
              placeholder="123 456 7890"
              required
              disabled={registering}
            />
          </div>

          <div>
            <label htmlFor="employee-payout" className={labelClass}>
              Comisión (%)
            </label>

            <input
              id="employee-payout"
              type="number"
              name="payoutRate"
              value={formData.payoutRate}
              onChange={handleChange}
              className={inputClass}
              min="0"
              max="100"
              required
              disabled={registering}
            />
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-2 border-t border-slate-700/70 pt-4 sm:flex-row sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={registering}
            className="w-full rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-600 disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={registering || loadingBranches || !hasAvailableBranches}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {registering ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creando...
              </>
            ) : (
              "Crear barbero"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
