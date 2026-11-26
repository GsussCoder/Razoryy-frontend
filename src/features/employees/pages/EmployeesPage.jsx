import { useState, useContext } from "react";
import {
  AlertCircle,
  Plus,
  Users,
  Building2,
  RefreshCw,
  Pencil,
} from "lucide-react";
import { FEATURES } from "../../../config/permissions";
import { usePermissions } from "../../../hooks/usePermissions";
import { useEmployees } from "../hooks/useEmployees";
import { AuthContext } from "../../../contexts/AuthContext";
import { EmployeeFormModal } from "../modals/EmployeeFormModal";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createEmployeesTour } from "../../../tours/steps/employeesTour";
import { EditEmployeeModal } from "../modals/EditEmployeeModal";
import DataTable from "../../../components/ui/DataTable";
import SummaryCard from "../../../components/ui/SummaryCard";
import { useBranches } from "../../branches/hooks/useBranches";

export default function EmployeesPage() {
  const { can } = usePermissions();
  const { user } = useContext(AuthContext);
  const { refetch, changeState, data, isLoading, error, togglingId } = useEmployees();
  const { branches } = useBranches();

  console.log(data)

  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setShowEditModal(true);
  };
  const isMobile = useBreakpoint();

  usePageTour("employees", () =>
    createEmployeesTour({ role: user?.role, isMobile }),
  );

  const activeCount = data.filter((employee) => employee.isActive).length;
  const inactiveCount = data.length - activeCount;

  const columns = [
    {
      header: "Empleado",
      accessor: "name",
      render: (value, row) => (
        <div className="flex min-w-37.5 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-semibold text-indigo-300">
            {value?.charAt(0)?.toUpperCase() || "?"}
          </div>

          <div className="min-w-0">
            <p className="truncate font-medium text-white">
              {`${row.name || ""} ${row.lastname || ""}`.trim()}
            </p>
            <p className="max-w-45 truncate text-xs text-slate-500">
              {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Número",
      accessor: "phoneNumber",
      render: (value) => (
        <span className="whitespace-nowrap text-slate-300">
          {value || "No registrado"}
        </span>
      ),
    },
    {
      header: "Sucursal",
      accessor: "branch",
      render: (branch) =>
        branch ? (
          <span className="inline-flex max-w-45 items-center gap-1.5 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-300">
            <Building2 size={13} className="shrink-0" />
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
        <span className="text-sm text-slate-300">
          {value === "EMPLOYEE"
            ? "Empleado"
            : value
              ? value.charAt(0) + value.slice(1).toLowerCase()
              : "—"}
        </span>
      ),
    },
    {
      header: "Comisión",
      accessor: "payoutRate",
      render: (value) => (
        <span className="font-medium text-slate-300">{value ?? 0}%</span>
      ),
    },
    {
      header: "Estado",
      accessor: "isActive",
      render: (value, row) => {
        const isCurrentUser = row.id === user?.id;

        return (
          <button
            type="button"
            disabled={isCurrentUser || togglingId === row.id}
            onClick={() => changeState(row.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              value
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-rose-500/10 text-rose-400"
            } ${
              isCurrentUser
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer hover:opacity-75"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                value ? "bg-emerald-400" : "bg-rose-400"
              }`}
            />
            {togglingId === row.id ? "..." : value ? "Activo" : "Inactivo"}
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
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-indigo-500 hover:bg-indigo-500/10 hover:text-indigo-300"
        >
          <Pencil size={14} />
          Editar
        </button>
      ),
    },
  ];

  return (
    <div id="panel-employees" className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <Users size={15} />
            Administración del negocio
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white">
            Empleados
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Gestiona tu equipo y las sucursales a las que pertenece.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={refetch}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
            Actualizar
          </button>

          {can(FEATURES.MANAGE_EMPLOYEES) && (
            <button
              id="new-employee-button"
              type="button"
              onClick={() => setShowFormModal(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <Plus size={17} />
              Nuevo empleado
            </button>
          )}
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={Users}
          label="Total empleados"
          value={data.length}
          color="indigo"
        />

        <SummaryCard
          icon={Users}
          label="Activos"
          value={activeCount}
          color="emerald"
        />

        <SummaryCard
          icon={Users}
          label="Inactivos"
          value={inactiveCount}
          color="rose"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">
          <AlertCircle size={19} className="mt-0.5 shrink-0 text-rose-400" />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-rose-300">
              No se pudieron cargar los empleados
            </p>
            <p className="mt-1 wrap-break-word text-xs text-rose-300/70">
              {error}
            </p>
          </div>

          <button
            type="button"
            onClick={refetch}
            className="shrink-0 text-xs font-medium text-rose-300 hover:text-rose-200"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Tabla */}
      <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-800/50">
        <div className="border-b border-slate-700/80 px-4 py-4 sm:px-5">
          <h3 className="font-semibold text-white">Equipo de trabajo</h3>
          <p className="mt-1 text-xs text-slate-400">
            Consulta los datos, comisiones y sucursales de tu equipo.
          </p>
        </div>

        <div className="p-2 sm:p-4">
          <DataTable
            data={data}
            columns={columns}
            itemsPerPage={6}
            searchable={true}
            searchPlaceholder="Buscar empleado..."
            searchFields={["name", "lastname", "email", "phoneNumber", "role"]}
            emptyMessage={
              isLoading
                ? "Cargando empleados..."
                : "No hay empleados registrados"
            }
          />
        </div>
      </div>

      <EmployeeFormModal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSuccess={refetch}
      />

      <EditEmployeeModal
        isOpen={showEditModal}
        employee={selectedEmployee}
        branches={branches}
        onClose={() => setShowEditModal(false)}
        onSuccess={refetch}
      />
    </div>
  );
}
