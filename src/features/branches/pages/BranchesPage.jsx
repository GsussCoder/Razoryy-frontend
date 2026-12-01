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
import { useBranding } from "../../../contexts/BrandingContext";
import { useBranches } from "../hooks/useBranches";
import BranchCard from "../components/BranchCard";
import SummaryCard from "../../../shared/components/ui/SummaryCard";
import { BranchCreateModal } from "../modals/BranchCreateModal";

export default function BranchesPage() {
  const { branding } = useBranding();
  const {
    branches = [],
    isLoading,
    isToggling,
    error,
    refetch,
    changeState,
  } = useBranches();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const primaryColor = branding?.primaryColor || "#4f46e5";

  const activeCount = branches.filter(
    (branch) => branch.isActive ?? branch.active ?? false,
  ).length;

  const inactiveCount = branches.length - activeCount;

  const filters = [
    { id: "ALL", label: "Todas", count: branches.length },
    { id: "ACTIVE", label: "Activas", count: activeCount },
    { id: "INACTIVE", label: "Inactivas", count: inactiveCount },
  ];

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

  const hasActiveFilters = Boolean(search.trim()) || statusFilter !== "ALL";

  return (
    <section id="panel-branches" className="space-y-6">
      {/* Encabezado */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
            style={{
              color: primaryColor,
              backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
              borderColor: `color-mix(in srgb, ${primaryColor} 28%, transparent)`,
            }}
          >
            <Store className="h-3 w-3" />
            Ubicaciones
          </span>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Sucursales
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Administra los locales asociados a tu negocio y su disponibilidad.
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

          <button
            id="new-branch-button"
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 10px 25px -5px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
            }}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 sm:flex-initial"
          >
            <Plus className="h-4 w-4" />
            Nueva sucursal
          </button>
        </div>
      </header>

      {/* Tarjetas Bento KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Building2}
          label="Total de sucursales"
          value={branches.length}
          subtitle="Sedes registradas"
          accentColor={primaryColor}
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Sucursales activas"
          value={activeCount}
          subtitle="Disponibles para operar"
          color="emerald"
        />

        <SummaryCard
          icon={CircleOff}
          label="Sucursales inactivas"
          value={inactiveCount}
          subtitle="Pausadas temporalmente"
          color="slate"
        />
      </div>

      {/* Barra de búsqueda y filtros (sin doble caja) */}
      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o dirección..."
            className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 transition focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="inline-flex self-start rounded-xl border border-white/10 bg-slate-900/90 p-1 backdrop-blur-xl sm:self-auto">
          {filters.map((filter) => {
            const isActive = statusFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setStatusFilter(filter.id)}
                style={
                  isActive ? { backgroundColor: primaryColor } : undefined
                }
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "text-white shadow-md"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                    isActive
                      ? "bg-black/20 text-white"
                      : "bg-white/5 text-slate-400"
                  }`}
                >
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Error al cargar */}
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 backdrop-blur-xl sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-rose-300">
                No se pudieron cargar las sucursales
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

      {/* Grid de sucursales */}
      {isLoading && branches.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-2xl border border-white/10 bg-slate-900/70 p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-white/5" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded-md bg-white/10" />
                    <div className="h-3 w-16 rounded-md bg-white/5" />
                  </div>
                </div>
                <div className="h-6 w-16 rounded-full bg-white/5" />
              </div>
              <div className="mt-6 space-y-2 border-t border-white/5 pt-4">
                <div className="h-3 w-3/4 rounded-md bg-white/5" />
                <div className="h-3 w-1/2 rounded-md bg-white/5" />
              </div>
            </div>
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
        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/60 px-6 py-14 text-center backdrop-blur-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-400">
            <Building2 className="h-6 w-6" />
          </div>

          <h2 className="mt-4 text-base font-semibold text-white">
            {hasActiveFilters
              ? "No encontramos sucursales"
              : "Aún no hay sucursales"}
          </h2>

          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-400">
            {hasActiveFilters
              ? "Prueba ajustando tu búsqueda o cambiando el filtro de estado."
              : "Registra tu primera sucursal para empezar a asignar servicios y empleados."}
          </p>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              Limpiar filtros
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 10px 25px -5px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
              }}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-all hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Crear primera sucursal
            </button>
          )}
        </div>
      )}

      {/* Contador */}
      {branches.length > 0 && (
        <p className="text-center text-xs text-slate-500">
          Mostrando{" "}
          <span className="font-semibold tabular-nums text-slate-300">
            {filteredBranches.length}
          </span>{" "}
          de{" "}
          <span className="font-semibold tabular-nums text-slate-300">
            {branches.length}
          </span>{" "}
          {branches.length === 1 ? "sucursal" : "sucursales"}
        </p>
      )}

      <BranchCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleBranchCreated}
      />
    </section>
  );
}