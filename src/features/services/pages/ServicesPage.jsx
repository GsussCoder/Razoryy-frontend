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
import { useServices } from "../hooks/useServices";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createServicesTour } from "../../../tours/steps/servicesTour";
import DataTable from "../../../components/ui/DataTable";
import ServiceFormModal from "../modals/ServiceFormModal";
import ConfirmDeleteModal from "../../../components/modals/ConfirmDeleteModal";
import SummaryCard from "../../../components/ui/SummaryCard";

const formatPrice = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function ServicesPage() {
  const { can } = usePermissions();
  const { data = [], isLoading, refetch, deleteService } = useServices();
  const [showFormModal, setShowFormModal] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);

  const isMobile = useBreakpoint();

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

  const totalDuration = data.reduce(
    (total, service) => total + (Number(service.duration) || 0),
    0,
  );

  const averagePrice = data.length
    ? data.reduce((total, service) => total + (Number(service.price) || 0), 0) /
      data.length
    : 0;

  const columns = [
    {
      header: "Servicio",
      accessor: "nameService",
      render: (value) => (
        <div className="flex min-w-35 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
            <Scissors size={17} />
          </div>

          <span className="font-medium text-white">
            {value || "Sin nombre"}
          </span>
        </div>
      ),
    },
    {
      header: "Descripción",
      accessor: "description",
      render: (value) => (
        <span
          className="block max-w-55 truncate text-sm text-slate-400"
          title={value || ""}
        >
          {value || "Sin descripción"}
        </span>
      ),
    },
    {
      header: "Precio",
      accessor: "price",
      render: (value) => (
        <span className="whitespace-nowrap font-medium text-slate-200">
          {formatPrice(value)}
        </span>
      ),
    },
    {
      header: "Duración",
      accessor: "duration",
      render: (value) => (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-slate-300">
          <Clock3 size={14} className="text-slate-500" />
          {value} min
        </span>
      ),
    },
    {
      header: "Acciones",
      accessor: "id",
      render: (_, row) => (
        <div className="flex items-center gap-2">
          {can(FEATURES.MANAGE_SERVICES) && (
            <>
              <button
                type="button"
                onClick={() => handleEdit(row)}
                title="Editar servicio"
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-300"
              >
                <Pencil size={13} />
                Editar
              </button>

              <button
                type="button"
                onClick={() => handleDelete(row)}
                title="Eliminar servicio"
                className="flex items-center gap-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 px-2.5 py-1.5 text-xs font-medium text-rose-400 transition hover:bg-rose-500/15"
              >
                <Trash2 size={13} />
                Borrar
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div id="panel-services" className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <Scissors size={15} />
            Administración del negocio
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white">
            Servicios
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Administra los servicios, precios y duración de cada sucursal.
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

          {can(FEATURES.MANAGE_SERVICES) && (
            <button
              id="new-service-button"
              type="button"
              onClick={handleCreate}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <Plus size={17} />
              Crear servicio
            </button>
          )}
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={Scissors}
          label="Total de servicios"
          value={data.length}
          color="indigo"
        />

        <SummaryCard
          icon={DollarSign}
          label="Precio promedio"
          value={formatPrice(averagePrice)}
          color="emerald"
        />

        <SummaryCard
          icon={Clock3}
          label="Duración acumulada"
          value={`${totalDuration} min`}
          color="amber"
        />
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-800/50">
        <div className="border-b border-slate-700/80 px-4 py-4 sm:px-5">
          <h3 className="font-semibold text-white">Catálogo de servicios</h3>

          <p className="mt-1 text-xs text-slate-400">
            Consulta los servicios disponibles en tus sucursales.
          </p>
        </div>

        <div className="p-2 sm:p-4">
          <DataTable
            data={data}
            columns={columns}
            itemsPerPage={6}
            searchable={true}
            searchPlaceholder="Buscar servicios..."
            searchFields={["nameService", "description", "branch.name"]}
            emptyMessage={
              isLoading
                ? "Cargando servicios..."
                : "No hay servicios registrados"
            }
          />
        </div>
      </div>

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
