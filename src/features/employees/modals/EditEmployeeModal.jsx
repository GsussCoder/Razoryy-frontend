import { useEffect, useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import Modal from "../../../components/ui/Modal";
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
  if (normalized === "employee") return "empleado";
  if (normalized === "cashier") return "cajero";
  if (normalized === "admin" || normalized === "administrator") {
    return "administrador o admin";
  }
  return role || "";
}

export function EditEmployeeModal({
  isOpen,
  employee,
  branches = [],
  onClose,
  onSave, // Opcional: async (payload) => ...
  onSuccess,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const { editEmployee } = useEmployees();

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!employee?.id || isSubmitting) return;

    const rawRate = String(formData.payoutRate ?? "").trim();
    const numericRate = rawRate === "" ? 0 : Number(rawRate);

    if (Number.isNaN(numericRate) || numericRate < 0) {
      setError("La comisión debe ser un número mayor o igual a 0.");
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
      handleClose();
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

  const handleClose = () => {
    if (isSubmitting) return;
    setFormData(INITIAL_FORM);
    setError(null);
    onClose();
  };

  const roleBadgeText = getRoleDisplayLabel(employee?.role || formData.role);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Editar empleado"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Información del empleado */}
        <div className="rounded-xl border border-slate-700/80 bg-slate-900/50 p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
                <Pencil size={18} />
              </div>

              <div className="min-w-0">
                <p className="truncate font-medium text-white">
                  {employee
                    ? `${employee.name} ${employee.lastname || ""}`.trim()
                    : "Empleado"}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {employee?.email ||
                    "Actualiza datos básicos, rol, comisión y sucursal."}
                </p>
              </div>
            </div>

            {roleBadgeText && (
              <span className="shrink-0 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-300">
                {roleBadgeText}
              </span>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Nombre y apellido */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-xs font-medium text-slate-200"
            >
              Nombre
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="lastname"
              className="mb-1 block text-xs font-medium text-slate-200"
            >
              Apellido
            </label>
            <input
              id="lastname"
              name="lastname"
              type="text"
              value={formData.lastname}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50"
            />
          </div>
        </div>

        {/* Rol y comisión */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="role"
              className="mb-1 block text-xs font-medium text-slate-200"
            >
              Rol
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50"
            >
              {EDITABLE_ROLES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="payoutRate"
              className="mb-1 block text-xs font-medium text-slate-200"
            >
              Comisión
            </label>
            <input
              id="payoutRate"
              name="payoutRate"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={formData.payoutRate}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50"
            />
          </div>
        </div>

        {/* Sucursal */}
        <div>
          <label
            htmlFor="branchId"
            className="mb-1 block text-xs font-medium text-slate-200"
          >
            Sucursal
          </label>
          <select
            id="branchId"
            name="branchId"
            value={formData.branchId}
            onChange={handleChange}
            disabled={isSubmitting}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-50"
          >
            <option value="">Sin sucursal asignada</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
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
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Pencil size={15} />
                Guardar cambios
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
