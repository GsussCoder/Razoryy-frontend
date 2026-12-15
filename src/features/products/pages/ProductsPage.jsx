import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Power,
  RefreshCw,
  Package,
  Boxes,
  AlertTriangle,
  Building2,
  SlidersHorizontal,
} from "lucide-react";
import { FEATURES } from "../../../config/permissions";
import { usePermissions } from "../../../hooks/usePermissions";
import { useBranches } from "../../branches/hooks/useBranches";
import { useProducts } from "../hooks/useProducts";
import { useInventory } from "../hooks/useInventory";
import { useBranding } from "../../../contexts/BrandingContext";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createProductsTour } from "../../../tours/steps/productsTour";
import DataTable from "../../../shared/components/ui/DataTable";
import PageHeader from "../../../shared/components/ui/PageHeader";
import PrimaryButton from "../../../shared/components/ui/PrimaryButton";
import SummaryCard from "../../../shared/components/ui/SummaryCard";
import { formatCurrency } from "../../../lib/format";
import StockModal from "../modals/StockModal";
import ProductFormModal from "../modals/ProductFormModal";

export default function ProductsPage() {
  const { can } = usePermissions();
  const { branches = [], isLoading: isLoadingBranches } = useBranches();
  const {
    data: products = [],
    isLoading: isLoadingProducts,
    refetch: refetchProducts,
    changeStateProduct,
  } = useProducts();
  const { branding } = useBranding();
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const activeBranches = useMemo(
    () => branches.filter((b) => b.isActive === true),
    [branches],
  );

  const activeBranchId = useMemo(() => {
    const isSelectedActive = activeBranches.some(
      (b) => b.id === selectedBranchId,
    );
    return isSelectedActive
      ? selectedBranchId
      : (activeBranches[0]?.id ?? null);
  }, [activeBranches, selectedBranchId]);

  const {
    inventory = [],
    isLoading: isLoadingInventory,
    refetch: refetchInventory,
    setStock,
  } = useInventory(activeBranchId);

  // Estados de modales
  const [showFormModal, setShowFormModal] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);

  const [showStockModal, setShowStockModal] = useState(false);
  const [productForStock, setProductForStock] = useState(null);

  const isMobile = useBreakpoint();
  const canManage = can(FEATURES.MANAGE_PRODUCTS);
  const primaryColor = branding?.primaryColor || "#4f46e5";

  usePageTour("products", () => createProductsTour({ isMobile }));

  const selectedBranch = useMemo(
    () => activeBranches.find((b) => b.id === activeBranchId) ?? null,
    [activeBranches, activeBranchId],
  );

  // Cruce de catálogo global + stock de la sucursal seleccionada
  const data = useMemo(() => {
    const stockMap = new Map(
      inventory
        .filter((item) => !item.branchId || item.branchId === activeBranchId)
        .map((item) => [item.productId, Number(item.stock) || 0]),
    );

    return products.map((product) => {
      const prodId = product.id ?? product.productId;
      return {
        ...product,
        id: prodId,
        name: product.name ?? product.productName,
        isActive: product.isActive ?? product.active ?? true,
        stock: stockMap.get(prodId) ?? 0,
      };
    });
  }, [products, inventory, activeBranchId]);

  const isLoading = isLoadingProducts || isLoadingInventory;

  const refetchAll = () => {
    refetchProducts();
    refetchInventory();
  };

  // KPIs de la sucursal activa
  const activeProductsCount = data.filter((item) => item.isActive).length;
  const totalUnits = data.reduce(
    (acc, item) => acc + (Number(item.stock) || 0),
    0,
  );
  const outOfStockCount = data.filter(
    (item) => item.isActive && (Number(item.stock) || 0) === 0,
  ).length;

  const handleCreate = () => {
    setProductToEdit(null);
    setShowFormModal(true);
  };

  const handleEdit = (product) => {
    setProductToEdit(product);
    setShowFormModal(true);
  };

  const handleEditStock = (product) => {
    if (!canManage || !activeBranchId) return;
    setProductForStock(product);
    setShowStockModal(true);
  };

  const handleToggleActive = async (product) => {
    await changeStateProduct(product.id);
    await refetchInventory();
  };

  const handleSaveStock = async (newStock) => {
    if (!productForStock) return;
    try {
      await setStock({
        productId: productForStock.id,
        stock: newStock,
      });
      setShowStockModal(false);
      setProductForStock(null);
    } catch {
      // useInventory ya muestra el toast de error; mantenemos el modal abierto
    }
  };

  const getStockStyle = (stock) => {
    if (stock === 0) {
      return {
        label: "Sin stock",
        classes:
          "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/15",
      };
    }
    if (stock <= 3) {
      return {
        label: `${stock} uds. · Bajo`,
        classes:
          "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15",
      };
    }
    return {
      label: `${stock} uds.`,
      classes:
        "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700",
    };
  };

  const columns = [
    {
      header: "Producto",
      accessor: "name",
      render: (value, row) => (
        <div className="flex min-w-44 items-center gap-3">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
            style={{
              color: primaryColor,
              backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
              borderColor: `color-mix(in srgb, ${primaryColor} 25%, transparent)`,
            }}
          >
            <Package className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span
              className={`font-semibold ${
                row.isActive ? "text-white" : "text-slate-400 line-through"
              }`}
            >
              {value || "Sin nombre"}
            </span>
            {!row.isActive && (
              <span className="text-[11px] font-medium text-rose-400">
                Inactivo
              </span>
            )}
          </div>
        </div>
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
      header: `Stock (${selectedBranch?.name || "Sucursal"})`,
      accessor: "stock",
      render: (value, row) => {
        const badge = getStockStyle(Number(value) || 0);
        return (
          <button
            type="button"
            disabled={!canManage}
            onClick={() => handleEditStock(row)}
            title={canManage ? "Clic para ajustar stock en esta sucursal" : ""}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums transition-colors ${badge.classes} ${
              canManage ? "cursor-pointer" : "cursor-default"
            }`}
          >
            {canManage && <SlidersHorizontal className="h-3 w-3 opacity-80" />}
            {badge.label}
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
                  title="Editar producto"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700/50 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleActive(row)}
                  title={
                    !row.isActive ? "Activar producto" : "Desactivar producto"
                  }
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    !row.isActive
                      ? "text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-300"
                      : "text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {!row.isActive ? "Activar" : "Desactivar"}
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div id="panel-products" className="space-y-6">
      <PageHeader
        eyebrow="Inventario"
        title="Inventario de productos"
        description="Administra el catálogo global y controla el stock disponible por sucursal."
        action={
          <div className="flex items-center gap-2.5">
            <select
              id="products-branch-selector"
              value={activeBranchId ?? ""}
              onChange={(e) => setSelectedBranchId(e.target.value || null)}
              aria-label="Seleccionar sucursal"
              className="cursor-pointer rounded-xl border border-slate-700/60 bg-slate-800/60 px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none"
            >
              {activeBranches.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-900">
                  {b.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={refetchAll}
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
                id="new-product-button"
                icon={Plus}
                onClick={handleCreate}
              >
                Nuevo producto
              </PrimaryButton>
            )}
          </div>
        }
      />

      {/* Tarjetas Bento KPI */}
      <div
        id="products-kpi-grid"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <SummaryCard
          icon={Package}
          label="Productos activos"
          value={activeProductsCount}
          subtitle="Disponibles en el catálogo"
          accentColor={primaryColor}
        />

        <SummaryCard
          icon={Boxes}
          label="Stock disponible"
          value={`${totalUnits} uds.`}
          subtitle={`En ${selectedBranch?.name || "esta sucursal"}`}
          color="emerald"
        />

        <SummaryCard
          icon={AlertTriangle}
          label="Sin stock"
          value={outOfStockCount}
          subtitle="No disponibles para venta"
          color="rose"
        />
      </div>

      {/* Tabla */}
      <DataTable
        id="products-data-table"
        data={data}
        columns={columns}
        itemsPerPage={6}
        isLoading={isLoading}
        searchable={true}
        searchPlaceholder="Buscar producto..."
        searchFields={["name"]}
        emptyMessage={
          isLoading ? "Cargando productos..." : "No hay productos registrados"
        }
      />

      <ProductFormModal
        isOpen={showFormModal}
        onClose={() => {
          setShowFormModal(false);
          setProductToEdit(null);
        }}
        onSuccess={refetchAll}
        productToEdit={productToEdit}
      />

      <StockModal
        isOpen={showStockModal}
        onClose={() => {
          setShowStockModal(false);
          setProductForStock(null);
        }}
        product={productForStock}
        branch={selectedBranch}
        onSave={handleSaveStock}
      />
    </div>
  );
}
