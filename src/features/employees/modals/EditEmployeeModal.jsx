import { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  ChevronDown,
  Loader2,
  Pencil,
  Percent,
} from "lucide-react";
import Modal from "../../../shared/components/ui/Modal";
import { useBranding } from "../../../contexts/BrandingContext";
import { useEmployees } from "../hooks/useEmployees";

const INITIAL_FORM = {
  name: "",
  lastname: "",
  role: "EMPLOYEE",
  payoutRate: "",
  branchId: "",
};

const EDITABLE_ROLES = [
  { value: "EMPLOYEE", label: "Empleado" },
  { value: "CASHIER", label: "Cajero" },
];

function getRoleDisplayLabel(role) {
  const normalized = String(role || "").toLowerCase();
  if (normalized === "employee") return "Empleado";
  if (normalized === "cashier") return "Cajero";
  if (normalized === "admin" || normalized === "administrator") {
    return "Administrador";
  }
  return role || "";
}

const inputClass =
  "w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-white/30 focus:bg-slate-950/80 focus:ring-2 focus:ring-white/10 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "mb-1.5 block text-xs font-medium text-slate-300";

export function EditEmployeeModal({
  isOpen,
  employee,
  branches = [],
  onClose,
  onSave, // Opcional: async (payload) => ...
  onSuccess,
}) {
  const { branding } = useBranding();
  const { editEmployee } = useEmployees();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const primaryColor = branding?.primaryColor || "#4f46e5";

  useEffect(() => {
    if (isOpen && employee) {
      const normalizedRole = String(employee.role || "").toUpperCase();
      const safeRole = normalizedRole === "CASHIER" ? "CASHIER" : "EMPLOYEE";

      setFormData({
        name: employee.name ?? "",
        lastname: employee.lastname ?? "",
        role: safeRole,
        payoutRate:
          employee.payoutRate !== undefined && employee.payoutRate !== null
            ? String(employee.payoutRate)
            : "",
        branchId: employee.branch?.id ?? "",
      });
      setError(null);
    } else if (!isOpen) {
      setFormData(INITIAL_FORM);
      setError(null);
    }
  }, [isOpen, employee]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetAndClose = () => {
    setFormData(INITIAL_FORM);
    setError(null);
    onClose?.();
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetAndClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!employee?.id || isSubmitting) return;

    const rawRate = String(formData.payoutRate ?? "").trim();
    const numericRate = rawRate === "" ? 0 : Number(rawRate);

    if (Number.isNaN(numericRate) || numericRate < 0 || numericRate > 100) {
      setError("La comisión debe ser un porcentaje entre 0 y 100.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const payload = {
      employeeId: employee.id,
      name: formData.name.trim(),
      lastname: formData.lastname.trim(),
      payoutRate: numericRate,
      role: String(formData.role || "EMPLOYEE").toUpperCase(),
      branchId: formData.branchId || null,
    };

    try {
      if (onSave) {
        await onSave(payload);
      } else {
        await editEmployee(payload);
      }

      onSuccess?.(payload);
      resetAndClose();
    } catch (err) {
      console.error("Error al actualizar el empleado:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "No se pudieron guardar los cambios.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const fullName = employee
    ? `${employee.name || ""} ${employee.lastname || ""}`.trim()
    : "Empleado";
  const initial = (employee?.name || employee?.lastname || "?")
    .charAt(0)
    .toUpperCase();
  const roleBadgeText = getRoleDisplayLabel(employee?.role || formData.role);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Editar empleado"
      subtitle="Actualiza los datos básicos, cargo, comisión y sucursal."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Resumen del empleado */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-bold"
              style={{
                color: primaryColor,
                backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
                borderColor: `color-mix(in srgb, ${primaryColor} 25%, transparent)`,
              }}
            >
              {initial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {fullName || "Empleado"}
              </p>
              <p className="truncate text-xs text-slate-400">
                {employee?.email || "Sin correo registrado"}
              </p>
            </div>
          </div>

          {roleBadgeText && (
            <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-slate-300">
              {roleBadgeText}
            </span>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <p className="min-w-0 flex-1 wrap-break-word">{error}</p>
          </div>
        )}

        {/* Nombre y apellido */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-employee-name" className={labelClass}>
              Nombre
            </label>
            <input
              id="edit-employee-name"
              name="name"
              type="text"
              required
              placeholder="Ej. Juan"
              value={formData.name}
              onChange={handleChange}
              disabled={isSubmitting}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="edit-employee-lastname" className={labelClass}>
              Apellido
            </label>
            <input
              id="edit-employee-lastname"
              name="lastname"
              type="text"
              placeholder="Ej. Pérez"
              value={formData.lastname}
              onChange={handleChange}
              disabled={isSubmitting}
              className={inputClass}
            />
          </div>
        </div>

        {/* Cargo y comisión */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-employee-role" className={labelClass}>
              Cargo
            </label>
            <div className="relative">
              <select
                id="edit-employee-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`${inputClass} appearance-none pr-9`}
              >
                {EDITABLE_ROLES.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                    className="bg-slate-900 text-white"
                  >
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div>
            <label htmlFor="edit-employee-payout" className={labelClass}>
              Comisión
            </label>
            <div className="relative">
              <input
                id="edit-employee-payout"
                name="payoutRate"
                type="number"
                step="0.01"
                min="0"
                max="100"
                placeholder="0.00"
                value={formData.payoutRate}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`${inputClass} pr-9 tabular-nums`}
              />
              <Percent className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Sucursal */}
        <div>
          <label htmlFor="edit-employee-branch" className={labelClass}>
            Sucursal
          </label>
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              id="edit-employee-branch"
              name="branchId"
              value={formData.branchId}
              onChange={handleChange}
              disabled={isSubmitting}
              className={`${inputClass} appearance-none pl-10 pr-9`}
            >
              <option value="" className="bg-slate-900 text-white">
                Sin sucursal asignada
              </option>
              {branches.map((branch) => (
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
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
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
            disabled={isSubmitting}
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 10px 25px -5px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Pencil className="h-4 w-4" />
                Guardar cambios
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}