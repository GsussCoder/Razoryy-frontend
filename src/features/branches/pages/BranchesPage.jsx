import { useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  CircleOff,
  Plus,
  RefreshCw,
  Search,
  Store,
} from "lucide-react";
import { useBranches } from "../hooks/useBranches";
import BranchCard from "../components/BranchCard";
import SummaryCard from "../../../components/ui/SummaryCard";
import { BranchCreateModal } from "../modals/BranchCreateModal";

const FILTERS = [
  { id: "ALL", label: "Todas" },
  { id: "ACTIVE", label: "Activas" },
  { id: "INACTIVE", label: "Inactivas" },
];

export default function BranchesPage() {
  const { branches, isLoading, isToggling, error, refetch, changeState } = useBranches();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const activeCount = branches.filter(
    (branch) => branch.isActive ?? branch.active ?? false,
  ).length;

  const inactiveCount = branches.length - activeCount;

  const filteredBranches = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("es");

    return branches.filter((branch) => {
      const active = branch.isActive ?? branch.active ?? false;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" ? active : !active);

      const address =
        typeof branch.address === "string"
          ? branch.address
          : JSON.stringify(branch.address || {});

      const matchesSearch =
        !term ||
        `${branch.name || ""} ${address}`
          .toLocaleLowerCase("es")
          .includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [branches, search, statusFilter]);

  const handleBranchCreated = async () => {
    await refetch();
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
            <Store size={16} />
            Administración del negocio
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Sucursales
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Consulta y visualiza las sucursales asociadas a tu negocio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={refetch}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Actualizar
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <Plus size={16} />
            Nueva sucursal
          </button>
        </div>
      </header>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={Building2}
          label="Total de sucursales"
          value={branches.length}
          color="indigo"
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Sucursales activas"
          value={activeCount}
          color="emerald"
        />

        <SummaryCard
          icon={CircleOff}
          label="Sucursales inactivas"
          value={inactiveCount}
          color="slate"
        />
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-slate-700/80 bg-slate-800/60 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar sucursal..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
          </div>

          <div className="flex gap-1 rounded-xl bg-slate-900/80 p-1">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setStatusFilter(filter.id)}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition sm:text-sm ${
                  statusFilter === filter.id
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error al cargar */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">
          <AlertCircle className="text-rose-400" size={20} />

          <div className="flex-1">
            <p className="text-sm font-medium text-rose-200">
              No se pudieron cargar las sucursales
            </p>
            <p className="text-xs text-rose-300/80">{error}</p>
          </div>

          <button
            type="button"
            onClick={refetch}
            className="text-sm font-medium text-rose-300"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Error al activar/desactivar */}
      {/* {toggleError && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <AlertCircle className="text-amber-400" size={20} />
          <p className="text-sm text-amber-200">{toggleError}</p>
        </div>
      )} */}

      {/* Branches */}
      {isLoading && branches.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl bg-slate-800"
            />
          ))}
        </div>
      ) : filteredBranches.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredBranches.map((branch) => {
            const branchId = branch.id ?? branch._id;

            return (
              <BranchCard
                key={branchId}
                branch={branch}
                changeState={changeState}
                isToggling={isToggling === branchId}
              />
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/30 px-5 py-12 text-center">
          <Building2 className="mx-auto text-slate-500" size={32} />

          <h2 className="mt-4 font-semibold text-white">
            {search || statusFilter !== "ALL"
              ? "No encontramos sucursales"
              : "Aún no hay sucursales"}
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {search || statusFilter !== "ALL"
              ? "Prueba cambiando los filtros."
              : "Cuando registres las sucursales, aparecerán aquí."}
          </p>

          {(search || statusFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="mt-4 text-sm font-medium text-indigo-300"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      <p className="text-center text-xs text-slate-600">
        Mostrando {filteredBranches.length} de {branches.length} sucursales
      </p>

      <BranchCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleBranchCreated}
      />
    </section>
  );
}
