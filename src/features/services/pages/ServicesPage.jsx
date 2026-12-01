import { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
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
import ServiceFormModal from "../modals/ServiceFormModal";
import ConfirmDeleteModal from "../../../shared/components/modals/ConfirmDeleteModal";
import SummaryCard from "../../../shared/components/ui/SummaryCard";

const formatPrice = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function ServicesPage() {
  const { can } = usePermissions();
  const { branding } = useBranding();
  const { data = [], isLoading, refetch, deleteService } = useServices();

  const [showFormModal, setShowFormModal] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);

  const isMobile = useBreakpoint();
  const canManage = can(FEATURES.MANAGE_SERVICES);
  const primaryColor = branding?.primaryColor || "#4f46e5";

  usePageTour("services", () => createServicesTour({ isMobile }));

  const handleCreate = () => {
    setServiceToEdit(null);
    setShowFormModal(true);
  };

  const handleEdit = (service) => {
    setServiceToEdit(service);
    setShowFormModal(true);
  };

  const handleDelete = (service) => {
    setServiceToDelete(service);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!serviceToDelete) return;
    await deleteService(serviceToDelete.id);
    setServiceToDelete(null);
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
        <span className="whitespace-nowrap font-bold tabular-nums text-emerald-400">
          {formatPrice(value)}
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
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/10 hover:bg-white/10 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(row)}
                  title="Eliminar servicio"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Borrar
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div id="panel-services" className="space-y-6">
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
            Catálogo
          </span>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Servicios
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Administra los servicios, precios y duración de cada sucursal.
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
              id="new-service-button"
              type="button"
              onClick={handleCreate}
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 10px 25px -5px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
              }}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 sm:flex-initial"
            >
              <Plus className="h-4 w-4" />
              Crear servicio
            </button>
          )}
        </div>
      </div>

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
          value={formatPrice(averagePrice)}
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

      <ServiceFormModal
        isOpen={showFormModal}
        onClose={handleCloseFormModal}
        onSuccess={refetch}
        serviceToEdit={serviceToEdit}
      />

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setServiceToDelete(null);
        }}
        onConfirm={confirmDelete}
        itemName={serviceToDelete?.nameService}
      />
    </div>
  );
}