import { useState } from "react";
import {
  Plus,
  Pencil,
  Loader2,
  RefreshCw,
  Scissors,
  Clock3,
  DollarSign,
  Building2,
} from "lucide-react";
import { FEATURES } from "../../../config/permissions";
import { usePermissions } from "../../../hooks/usePermissions";
import { useBranding } from "../../../contexts/BrandingContext";
import { useServices } from "../hooks/useServices";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createServicesTour } from "../../../tours/steps/servicesTour";
import DataTable from "../../../shared/components/ui/DataTable";
import PageHeader from "../../../shared/components/ui/PageHeader";
import PrimaryButton from "../../../shared/components/ui/PrimaryButton";
import ServiceFormModal from "../modals/ServiceFormModal";
import SummaryCard from "../../../shared/components/ui/SummaryCard";
import { formatCurrency } from "../../../lib/format";
import { useAuth } from "../../../contexts/AuthContext";

export default function ServicesPage() {
  const { can } = usePermissions();
  const { user } = useAuth();
  const { branding } = useBranding();
  const { data = [], togglingId, isLoading, refetch, toggleService } = useServices();

  const [showFormModal, setShowFormModal] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState(null);

  const isMobile = useBreakpoint();
  const canManage = can(FEATURES.MANAGE_SERVICES);
  const primaryColor = branding?.primaryColor || "#4f46e5";

  usePageTour("services", () =>
    createServicesTour({ isMobile, canManage, role: user?.role }),
  );

  const handleCreate = () => {
    setServiceToEdit(null);
    setShowFormModal(true);
  };

  const handleEdit = (service) => {
    setServiceToEdit(service);
    setShowFormModal(true);
  };

  const handleCloseFormModal = () => {
    setShowFormModal(false);
    setServiceToEdit(null);
  };

  const averageDuration = data.length
    ? Math.round(
        data.reduce(
          (total, service) => total + (Number(service.duration) || 0),
          0,
        ) / data.length,
      )
    : 0;

  const averagePrice = data.length
    ? data.reduce((total, service) => total + (Number(service.price) || 0), 0) /
      data.length
    : 0;

  const columns = [
    {
      header: "Servicio",
      accessor: "nameService",
      render: (value) => (
        <div className="flex min-w-36 items-center gap-3">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
            style={{
              color: primaryColor,
              backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
              borderColor: `color-mix(in srgb, ${primaryColor} 25%, transparent)`,
            }}
          >
            <Scissors className="h-4 w-4" />
          </div>
          <span className="font-semibold text-white">
            {value || "Sin nombre"}
          </span>
        </div>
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
      header: "Descripción",
      accessor: "description",
      render: (value) => (
        <span
          className="block max-w-56 truncate text-sm text-slate-400"
          title={value || ""}
        >
          {value || "—"}
        </span>
      ),
    },
    {
      header: "Precio",
      accessor: "price",
      render: (value) => (
        <span className="whitespace-nowrap font-bold tabular-nums text-emerald-300">
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      header: "Duración",
      accessor: "duration",
      render: (value) => (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-medium tabular-nums text-cyan-300">
          <Clock3 className="h-3 w-3" />
          {value} min
        </span>
      ),
    },
    {
      header: "Estado",
      accessor: "isActive",
      render: (value, row) => {
        const isToggling = togglingId === row.id;

        return (
          <button
            type="button"
            disabled={!canManage || isToggling}
            onClick={() => toggleService(row.id)}
            title={value ? "Clic para desactivar" : "Clic para activar"}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
              value
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/20 bg-rose-500/10 text-rose-400"
            } ${
              !canManage || isToggling
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer hover:brightness-115"
            }`}
          >
            {isToggling ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <span className={`h-1.5 w-1.5 rounded-full ${value ? "bg-emerald-400" : "bg-rose-400"}`} />
            )}
            {isToggling ? "Actualizando..." : value ? "Activo" : "Inactivo"}
          </button>
        );
      },
    },
    ...(canManage
      ? [
          {
            header: "Acciones",
            accessor: "id",
            render: (_, row) => (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleEdit(row)}
                  title="Editar servicio"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700/50 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div id="panel-services" className="space-y-6">
      <PageHeader
        eyebrow="Catálogo"
        title="Catálogo de servicios"
        description="Administra los servicios, precios y duración de cada sucursal."
        action={
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={refetch}
              disabled={isLoading}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700/60 bg-slate-800/60 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Actualizar</span>
            </button>
            {canManage && (
              <PrimaryButton
                id="new-service-button"
                icon={Plus}
                onClick={handleCreate}
              >
                Nuevo servicio
              </PrimaryButton>
            )}
          </div>
        }
      />

      {/* Tarjetas Bento KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Scissors}
          label="Total de servicios"
          value={data.length}
          subtitle="Registrados en tu catálogo"
          accentColor={primaryColor}
        />

        <SummaryCard
          icon={DollarSign}
          label="Precio promedio"
          value={formatCurrency(averagePrice)}
          subtitle="Tarifa media por servicio"
          color="emerald"
        />

        <SummaryCard
          icon={Clock3}
          label="Duración promedio"
          value={`${averageDuration} min`}
          subtitle="Tiempo estimado por cita"
          color="cyan"
        />
      </div>

      {/* Tabla */}
      <div id="services-table">
        <DataTable
          id="services-data-table"
          data={data}
          columns={columns}
          itemsPerPage={6}
          isLoading={isLoading}
          searchable={true}
          searchPlaceholder="Buscar por servicio, descripción o sucursal..."
          searchFields={["nameService", "description", "branch.name"]}
          emptyMessage={
            isLoading ? "Cargando servicios..." : "No hay servicios registrados"
          }
        />
      </div>

      <ServiceFormModal
        isOpen={showFormModal}
        onClose={handleCloseFormModal}
        onSuccess={refetch}
        serviceToEdit={serviceToEdit}
      />
    </div>
  );
}
