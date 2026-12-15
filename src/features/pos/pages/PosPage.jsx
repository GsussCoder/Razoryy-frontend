import { useMemo, useState } from "react";
import { CalendarCheck, Package, Scissors, Loader2 } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useBranch } from "../../../contexts/BranchContext";
import { useToast } from "../../../contexts/ToastContext";
import { usePermissions } from "../../../hooks/usePermissions";
import { FEATURES } from "../../../config/permissions";
import PageHeader from "../../../shared/components/ui/PageHeader";
import BranchSelector from "../../../shared/components/ui/BranchSelector";
import { useLiveStats } from "../../finance/boxes/hooks/useLiveStats";
import { useBoxes } from "../../finance/boxes/hooks/useBoxes";
import CashBoxStatusBanner from "../../finance/boxes/components/CashBoxStatusBanner";
import OpenBoxModal from "../../finance/boxes/modals/OpenBoxModal";
import { paymentsApi } from "../../finance/payments/services/paymentsApi";
import { useProducts } from "../../products/hooks/useProducts";
import { useInventory } from "../../products/hooks/useInventory";
import { usePosCart } from "../hooks/usePosCart";
import CashBoxGate from "../components/CashBoxGate";
import ServicePicker from "../components/ServicePicker";
import ProductPicker from "../components/ProductPicker";
import AppointmentCharge from "../components/AppointmentCharge";
import TicketPanel from "../components/TicketPanel";
import ChargeConfirmModal from "../modals/ChargeConfirmModal";
import { useBranding } from "../../../contexts/BrandingContext";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createPosTour } from "../../../tours/steps/posTour";

export default function PosPage() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const { showSuccess, showError } = useToast();
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const isMobile = useBreakpoint();

  const { branchId, branch, catalog, needsBranchSelection, isResolving } =
    useBranch();

  const canCharge = can(FEATURES.CHARGE_APPOINTMENTS);
  const canAttribute = can(FEATURES.ATTRIBUTE_TO_OTHERS);
  const canOperate = can(FEATURES.OPERATE_CASH_BOX);

  const live = useLiveStats(branchId);
  const { openBox, isOpening } = useBoxes();
  const cart = usePosCart();
  const { data: products } = useProducts();
  const inventory = useInventory(branchId);

  const [mode, setMode] = useState(canCharge ? "appointment" : "service");
  const [method, setMethod] = useState("CASH");
  const [showOpen, setShowOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const modes = [
    {
      id: "appointment",
      label: "Cobrar cita",
      icon: CalendarCheck,
      visible: canCharge,
    },
    { id: "service", label: "Servicio suelto", icon: Scissors, visible: true },
    { id: "product", label: "Producto", icon: Package, visible: true },
  ].filter((m) => m.visible);

  const employees = useMemo(
    () => catalog.employees.filter((e) => e.branchId === branchId),
    [catalog.employees, branchId],
  );

  const productItems = useMemo(() => {
    const priceById = new Map(
      products.map((p) => [p.id, Number(p.price) || 0]),
    );
    return inventory.inventory
      .filter((item) => priceById.has(item.productId) && Number(item.stock) > 0)
      .map((item) => ({
        id: item.productId,
        name: item.productName,
        stock: Number(item.stock) || 0,
        price: priceById.get(item.productId),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [inventory.inventory, products]);

  const gateState = (() => {
    if (needsBranchSelection) return "no-branch";
    if (isResolving || !branchId || !live.isReady) return "loading";
    return live.hasOpenBox ? "open" : "closed";
  })();

  usePageTour("pos", () =>createPosTour({ isMobile, gateState, mode, canCharge, canAttribute,}));

  const handleOpen = async (openingCash) => {
    await openBox({ branchId, openingCash });
    live.refetch();
  };

  const handleCharge = async () => {
    setIsSubmitting(true);
    try {
      await paymentsApi.create({
        paymentMethod: method,
        branchId,
        items: cart.toPaymentItems({ includeEmployee: canAttribute }),
      });
      showSuccess("Cobro registrado correctamente.");
      cart.clear();
      setShowConfirm(false);
      live.refetch();
      inventory.refetch();
    } catch (err) {
      setShowConfirm(false);
      showError(err.message || "No se pudo registrar el cobro.");
      live.refetch();
      inventory.refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (gateState === "loading") {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
      </div>
    );
  }

  return (
    <div id="panel-pos" className="space-y-5">
      <PageHeader
        eyebrow="Operaciones"
        title="Punto de venta"
        description={
          branch ? `Punto de venta, cobra aquí servicios de citas, sueltos o productos · ${branch.name}` : "Punto de venta"
        }
        action={<BranchSelector />}
      />

      <div id="pos-cashbox-status">
        <CashBoxStatusBanner
          stats={live.stats}
          isReady={live.isReady || gateState === "no-branch"}
          canOperate={false}
          error={live.error}
          updatedAt={live.updatedAt}
          isRefreshing={live.isRefreshing}
          onRefresh={live.refetch}
          onOpen={() => setShowOpen(true)}
        />
      </div>

      {gateState !== "open" ? (
        <div id="pos-cashbox-gate">
          <CashBoxGate
            state={gateState}
            canOperate={canOperate && Boolean(branchId)}
            onOpen={() => setShowOpen(true)}
            error={live.error}
          />
        </div>
      ) : (
        <>
          {/* Pestañas */}
          <div
            id="pos-modes"
            role="tablist"
            aria-label="Tipo de cobro"
            className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5"
          >
            {modes.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(m.id)}
                  style={active ? { backgroundColor: primaryColor } : undefined}
                  className={`flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                    active
                      ? "text-white shadow-md"
                      : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {m.label}
                  {m.id !== "appointment" && cart.lines.length > 0 && (
                    <span className="rounded-full bg-slate-950/50 px-2 py-0.5 text-[11px] tabular-nums">
                      {cart.lines.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Renderizado condicional según la pestaña */}
          {mode === "appointment" && canCharge ? (
            // La cita se renderiza en todo el ancho y con su propio layout interno
            <AppointmentCharge branchId={branchId} onCharged={live.refetch} />
          ) : (
            // Servicios y Productos usan el layout de 2 columnas con el ticket
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
              <section>
                {mode === "service" ? (
                  <ServicePicker
                    services={catalog.services}
                    employees={employees}
                    canAttribute={canAttribute}
                    currentUserName={user?.name}
                    onAdd={cart.addService}
                  />
                ) : (
                  <ProductPicker
                    items={productItems}
                    inCart={cart.productQuantities}
                    isLoading={inventory.isLoading}
                    onAdd={cart.addProduct}
                  />
                )}
              </section>
              <TicketPanel
                lines={cart.lines}
                total={cart.total}
                method={method}
                onMethodChange={setMethod}
                onChangeQuantity={cart.changeQuantity}
                onRemove={cart.removeLine}
                onCharge={() => setShowConfirm(true)}
                disabled={isSubmitting}
              />
            </div>
          )}
        </>
      )}

      <OpenBoxModal
        isOpen={showOpen}
        onClose={() => setShowOpen(false)}
        onConfirm={handleOpen}
        branchName={branch?.name}
        isSubmitting={isOpening}
      />

      <ChargeConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleCharge}
        items={cart.lines}
        total={cart.total}
        method={method}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
