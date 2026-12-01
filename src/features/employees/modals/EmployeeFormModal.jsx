import { useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Percent,
  UserPlus,
} from "lucide-react";
import { useRegisterEmployee } from "../hooks/useRegisterEmployee";
import { useBranches } from "../../branches/hooks/useBranches";
import { useBranding } from "../../../contexts/BrandingContext";
import Modal from "../../../shared/components/ui/Modal";

const INITIAL_FORM = {
  name: "",
  number: "",
  email: "",
  password: "",
  payoutRate: 50,
  branchId: "",
};

const inputClass =
  "w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-white/30 focus:bg-slate-950/80 focus:ring-2 focus:ring-white/10 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "mb-1.5 block text-xs font-medium text-slate-300";

export function EmployeeFormModal({ isOpen, onClose, onSuccess }) {
  const { branding } = useBranding();
  const { register, registering } = useRegisterEmployee();
  const {
    branches = [],
    isLoading: loadingBranches,
    error: branchesError,
    refetch,
  } = useBranches();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitError, setSubmitError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const primaryColor = branding?.primaryColor || "#4f46e5";

  const activeBranches = useMemo(
    () =>
      branches.filter((branch) => branch.isActive ?? branch.active ?? false),
    [branches],
  );

  const hasAvailableBranches = activeBranches.length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setSubmitError(null);
    setShowPassword(false);
  };

  const handleClose = () => {
    if (registering) return;
    resetForm();
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.branchId || registering) return;

    setSubmitError(null);

    try {
      const [firstName, ...lastNameParts] = formData.name.trim().split(/\s+/);

      await register({
        name: firstName,
        lastname: lastNameParts.join(" ") || firstName,
        number: formData.number.trim(),
        email: formData.email.trim(),
        password: formData.password,
        payoutRate: Number(formData.payoutRate),
        branchId: formData.branchId,
      });

      resetForm();
      onSuccess?.();
      onClose?.();
    } catch (err) {
      console.error("Error al registrar el empleado:", err);
      setSubmitError(
        err?.response?.data?.message ||
          err?.message ||
          "No se pudo registrar el empleado. Intenta de nuevo.",
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nuevo empleado"
      subtitle="Registra un integrante del equipo y asígnalo a una sucursal activa."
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

        {/* Nombre completo */}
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
            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              id="employee-branch"
              name="branchId"
              value={formData.branchId}
              onChange={handleChange}
              className={`${inputClass} appearance-none pl-10 pr-9`}
              required
              disabled={registering || loadingBranches || !hasAvailableBranches}
            >
              <option value="" className="bg-slate-900 text-white">
                {loadingBranches
                  ? "Cargando sucursales..."
                  : "Selecciona una sucursal"}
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
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

          {branchesError ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs">
              <span className="flex items-center gap-1.5 text-rose-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                No se pudieron cargar las sucursales.
              </span>

              <button
                type="button"
                onClick={refetch}
                className="cursor-pointer font-semibold text-rose-200 underline-offset-2 hover:underline"
              >
                Reintentar
              </button>
            </div>
          ) : !loadingBranches && !hasAvailableBranches ? (
            <p className="mt-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
              No hay sucursales activas disponibles. Activa o registra una
              sucursal antes de crear un empleado.
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-400">
              Selecciona dónde trabajará este integrante del equipo.
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="employee-email" className={labelClass}>
            Correo electrónico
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
          <div className="relative">
            <input
              id="employee-password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`${inputClass} pr-10`}
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
              disabled={registering}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={registering}
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Teléfono y comisión */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="employee-number" className={labelClass}>
              Teléfono
            </label>
            <input
              id="employee-number"
              type="tel"
              name="number"
              value={formData.number}
              onChange={handleChange}
              className={`${inputClass} tabular-nums`}
              placeholder="300 123 4567"
              required
              disabled={registering}
            />
          </div>

          <div>
            <label htmlFor="employee-payout" className={labelClass}>
              Comisión
            </label>
            <div className="relative">
              <input
                id="employee-payout"
                type="number"
                name="payoutRate"
                value={formData.payoutRate}
                onChange={handleChange}
                className={`${inputClass} pr-9 tabular-nums`}
                min="0"
                max="100"
                required
                disabled={registering}
              />
              <Percent className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={registering}
            className="w-full cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={registering || loadingBranches || !hasAvailableBranches}
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 10px 25px -5px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {registering ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creando...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Crear empleado
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}