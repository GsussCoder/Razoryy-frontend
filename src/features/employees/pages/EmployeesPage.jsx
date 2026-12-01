import { useState, useContext } from "react";
import {
  AlertCircle,
  Plus,
  Users,
  UserCheck,
  UserX,
  Building2,
  RefreshCw,
  Pencil,
  Loader2,
} from "lucide-react";
import { FEATURES } from "../../../config/permissions";
import { usePermissions } from "../../../hooks/usePermissions";
import { useBranding } from "../../../contexts/BrandingContext";
import { useEmployees } from "../hooks/useEmployees";
import { AuthContext } from "../../../contexts/AuthContext";
import { EmployeeFormModal } from "../modals/EmployeeFormModal";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createEmployeesTour } from "../../../tours/steps/employeesTour";
import { EditEmployeeModal } from "../modals/EditEmployeeModal";
import DataTable from "../../../shared/components/ui/DataTable";
import SummaryCard from "../../../shared/components/ui/SummaryCard";
import { useBranches } from "../../branches/hooks/useBranches";

const ROLE_LABELS = {
  EMPLOYEE: "Empleado",
  ADMIN: "Administrador",
  OWNER: "Propietario",
};

const formatRole = (role) => {
  if (!role) return "—";
  return ROLE_LABELS[role] || role.charAt(0) + role.slice(1).toLowerCase();
};

export default function EmployeesPage() {
  const { can } = usePermissions();
  const { branding } = useBranding();
  const { user } = useContext(AuthContext);
  const {
    refetch,
    changeState,
    data = [],
    isLoading,
    error,
    togglingId,
  } = useEmployees();
  const { branches = [] } = useBranches();

  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const isMobile = useBreakpoint();
  const canManage = can(FEATURES.MANAGE_EMPLOYEES);
  const primaryColor = branding?.primaryColor || "#4f46e5";

  usePageTour("employees", () =>
    createEmployeesTour({ role: user?.role, isMobile }),
  );

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setSelectedEmployee(null);
  };

  const activeCount = data.filter((employee) => employee.isActive).length;
  const inactiveCount = data.length - activeCount;

  const columns = [
    {
      header: "Empleado",
      accessor: "name",
      render: (value, row) => {
        const fullName = `${row.name || ""} ${row.lastname || ""}`.trim();
        const initial = (value || row.lastname || "?").charAt(0).toUpperCase();

        return (
          <div className="flex min-w-44 items-center gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-bold"
              style={{
                color: primaryColor,
                backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
                borderColor: `color-mix(in srgb, ${primaryColor} 25%, transparent)`,
              }}
            >
              {initial}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold text-white">
                {fullName || "Sin nombre"}
              </p>
              <p className="max-w-48 truncate text-xs text-slate-400">
                {row.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      header: "Teléfono",
      accessor: "phoneNumber",
      render: (value) =>
        value ? (
          <span className="whitespace-nowrap tabular-nums text-slate-300">
            {value}
          </span>
        ) : (
          <span className="text-xs text-slate-500">No registrado</span>
        ),
    },
    {
      header: "Sucursal",
      accessor: "branch",
      render: (branch) =>
        branch ? (
          <span className="inline-flex max-w-44 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-slate-200">
            <Building2
              className="h-3 w-3 shrink-0"
              style={{ color: primaryColor }}
            />
            <span className="truncate">{branch.name}</span>
          </span>
        ) : (
          <span className="text-xs text-slate-500">Sin sucursal</span>
        ),
    },
    {
      header: "Cargo",
      accessor: "role",
      render: (value) => (
        <span className="text-sm text-slate-300">{formatRole(value)}</span>
      ),
    },
    {
      header: "Comisión",
      accessor: "payoutRate",
      render: (value) => (
        <span className="font-bold tabular-nums text-cyan-400">
          {value ?? 0}%
        </span>
      ),
    },
    {
      header: "Estado",
      accessor: "isActive",
      render: (value, row) => {
        const isCurrentUser = row.id === user?.id;
        const isToggling = togglingId === row.id;

        return (
          <button
            type="button"
            disabled={isCurrentUser || isToggling}
            onClick={() => changeState(row.id)}
            title={
              isCurrentUser
                ? "No puedes desactivar tu propio usuario"
                : value
                  ? "Clic para desactivar"
                  : "Clic para activar"
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
              value
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                : "border-rose-500/20 bg-rose-500/10 text-rose-400"
            } ${
              isCurrentUser || isToggling
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer hover:brightness-115"
            }`}
          >
            {isToggling ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  value ? "bg-emerald-400" : "bg-rose-400"
                }`}
              />
            )}
            {isToggling ? "Actualizando..." : value ? "Activo" : "Inactivo"}
          </button>
        );
      },
    },
    {
      header: "Acciones",
      accessor: "id",
      render: (_, row) => (
        <button
          type="button"
          onClick={() => handleEdit(row)}
          title="Editar empleado"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/10 hover:bg-white/10 hover:text-white"
        >
          <Pencil className="h-3.5 w-3.5" />
          Editar
        </button>
      ),
    },
  ];

  return (
    <div id="panel-employees" className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
            style={{
              color: primaryColor,
              backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
              borderColor: `color-mix(in srgb, ${primaryColor} 28%, transparent)`,
            }}
          >
            Equipo
          </span>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Empleados
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Gestiona tu equipo, comisiones y las sucursales a las que pertenece.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={refetch}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Actualizar</span>
          </button>

          {canManage && (
            <button
              id="new-employee-button"
              type="button"
              onClick={() => setShowFormModal(true)}
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 10px 25px -5px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
              }}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 sm:flex-initial"
            >
              <Plus className="h-4 w-4" />
              Nuevo empleado
            </button>
          )}
        </div>
      </div>

      {/* Tarjetas Bento KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Users}
          label="Total empleados"
          value={data.length}
          subtitle="Miembros registrados"
          accentColor={primaryColor}
        />

        <SummaryCard
          icon={UserCheck}
          label="Activos"
          value={activeCount}
          subtitle="Con acceso habilitado"
          color="emerald"
        />

        <SummaryCard
          icon={UserX}
          label="Inactivos"
          value={inactiveCount}
          subtitle="Temporalmente desactivados"
          color="rose"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 backdrop-blur-xl sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-rose-300">
                No se pudieron cargar los empleados
              </p>
              <p className="mt-0.5 wrap-break-word text-xs text-rose-300/80">
                {error}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={refetch}
            className="shrink-0 cursor-pointer self-start rounded-xl border border-rose-500/25 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/25 sm:self-center"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Tabla */}
      <DataTable
        id="employees-data-table"
        data={data}
        columns={columns}
        itemsPerPage={6}
        isLoading={isLoading}
        searchable={true}
        searchPlaceholder="Buscar por nombre, correo, sucursal o cargo..."
        searchFields={[
          "name",
          "lastname",
          "email",
          "phoneNumber",
          "role",
          "branch.name",
        ]}
        emptyMessage={
          isLoading
            ? "Cargando empleados..."
            : "No hay empleados registrados"
        }
      />

      <EmployeeFormModal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSuccess={refetch}
      />

      <EditEmployeeModal
        isOpen={showEditModal}
        employee={selectedEmployee}
        branches={branches}
        onClose={handleCloseEditModal}
        onSuccess={refetch}
      />
    </div>
  );
}