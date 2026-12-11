import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Banknote,
  Calendar,
  Coins,
  DollarSign,
  Scissors,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useBranch } from "../../../contexts/BranchContext";
import { usePermissions } from "../../../hooks/usePermissions";
import { FEATURES } from "../../../config/permissions";
import { formatCurrency, isSameLocalDay } from "../../../lib/format";
import PageHeader from "../../../shared/components/ui/PageHeader";
import BranchSelector from "../../../shared/components/ui/BranchSelector";
import { QuickActions } from "../../../shared/components/ui/QuickActions";
import RecentPaymentsTable from "../../../shared/components/ui/RecentPaymentsTable";
import SummaryCard from "../../../shared/components/ui/SummaryCard";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createDashboardTour } from "../../../tours/steps/dashboardTour";
import { useLiveStats } from "../../finance/boxes/hooks/useLiveStats";
import { useBoxes } from "../../finance/boxes/hooks/useBoxes";
import CashBoxStatusBanner from "../../finance/boxes/components/CashBoxStatusBanner";
import {
  AppointmentCounters,
  CashStatsCards,
  EMPTY_LIVE_STATS,
} from "../../finance/boxes/components/LiveStatsCards";
import OpenBoxModal from "../../finance/boxes/modals/OpenBoxModal";
import CloseBoxModal from "../../finance/boxes/modals/CloseBoxModal";
import { usePayments } from "../../finance/payments/hooks/usePayments";
import { useMyServices } from "../../finance/payments/hooks/useMyServices";
import { useAppointments } from "../../appointments/hooks/useAppointments";

/**
 * Dashboard del día (vista principal al iniciar sesión).
 * - ADMIN / CASHIER: totales y contadores de citas de la caja de la sucursal (live-stats, una consulta + botón de actualizar).
 * - EMPLOYEE: no ve la caja; ve solo SUS citas de hoy y los servicios que realizó hoy con su comisión.
 */
export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { can } = usePermissions();
  const isMobile = useBreakpoint();
  const { branchId, branch, needsBranchSelection } = useBranch();

  const showCash = can(FEATURES.VIEW_CASH_STATS);
  const canOperate = can(FEATURES.OPERATE_CASH_BOX);

  // El EMPLOYEE no puede ver la caja (el backend lo limita a ADMIN/CASHIER): ni se consulta ni se muestra.
  const live = useLiveStats(branchId, { enabled: showCash });
  const { openBox, closeBox, isOpening, isClosing } = useBoxes();
  // Pagos recientes: solo para quien ve la caja (ADMIN/CASHIER). El EMPLOYEE usa sus servicios (useMyServices).
  const { data: payments } = usePayments({ enabled: showCash });
  const { data: myServices } = useMyServices({ enabled: !showCash });
  const { data: myAppointments } = useAppointments({
    role: "EMPLOYEE",
    enabled: !showCash,
  });

  console.log(payments)

  const [showOpen, setShowOpen] = useState(false);
  const [showClose, setShowClose] = useState(false);

  usePageTour("dashboard", () =>
    createDashboardTour({ role: user?.role, isMobile }),
  );

  const myToday = useMemo(() => {
    const today = myAppointments.filter((a) => isSameLocalDay(a.startsAt));
    const count = (status) => today.filter((a) => a.status === status).length;
    const todayServices = myServices.filter(
      (r) => r.paymentStatus !== "VOIDED" && isSameLocalDay(r.createdAt),
    );
    return {
      reserved: count("RESERVED") + count("CONFIRMED") + count("IN_PROCESS"),
      finished: count("FINISHED"),
      cancelled: count("CANCELLED"),
      services: todayServices.length,
      payout: todayServices.reduce((sum, r) => sum + r.payoutAmount, 0),
    };
  }, [myAppointments, myServices]);

  const quickActions = [
    {
      icon: Wallet,
      label: "Punto de venta",
      iconColor: "text-emerald-400",
      onClick: () => navigate("/pos"),
      feature: FEATURES.NAV_POS,
    },
    {
      icon: Calendar,
      label: "Agenda de citas",
      iconColor: "text-blue-400",
      onClick: () => navigate("/agenda"),
      feature: FEATURES.NAV_APPOINTMENTS,
    },
    {
      icon: Banknote,
      label: "Arqueo de caja",
      iconColor: "text-indigo-400",
      onClick: () => navigate("/boxes"),
      feature: FEATURES.NAV_BOXES,
    },
    {
      icon: DollarSign,
      label: "Historial de pagos",
      iconColor: "text-green-400",
      onClick: () => navigate("/payments"),
      feature: FEATURES.NAV_PAYMENTS,
    },
    {
      icon: Coins,
      label: "Mis servicios",
      iconColor: "text-green-400",
      onClick: () => navigate("/my-payments"),
      feature: FEATURES.VIEW_MY_PAYMENTS,
    },
  ].filter((action) => !action.feature || can(action.feature));

  const handleOpen = async (openingCash) => {
    await openBox({ branchId, openingCash });
    live.refetch();
  };

  const handleClose = async (boxId, countedCash) => {
    await closeBox(boxId, countedCash);
    live.refetch();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        className="mb-1"
        eyebrow="Espacio de trabajo"
        title={showCash ? "Resumen general" : "Resumen general"}
        description={
          branch ? `Resumen del día · ${branch.name}` : "Resumen del día"
        }
        action={<BranchSelector />}
      />

      {!showCash ? null : needsBranchSelection ? (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          Elige una sucursal (arriba a la derecha) para ver el estado de su
          caja.
        </p>
      ) : (
        <div id="cash-box-banner">
          <CashBoxStatusBanner
            stats={live.stats}
            isReady={live.isReady || !branchId}
            canOperate={canOperate && Boolean(branchId)}
            onOpen={() => setShowOpen(true)}
            onClose={() => setShowClose(true)}
            onDetails={
              can(FEATURES.NAV_BOXES) ? () => navigate("/boxes") : undefined
            }
            error={live.error}
            updatedAt={live.updatedAt}
            isRefreshing={live.isRefreshing}
            onRefresh={live.refetch}
          />
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        <div className="order-2 min-w-0 space-y-5 lg:order-1 lg:flex-1">
          <div id="metrics-summary-grid" className="space-y-5">
            {showCash ? (
              live.isReady || live.stats ? (
                <>
                  <CashStatsCards stats={live.stats ?? EMPTY_LIVE_STATS} />
                  <AppointmentCounters
                    reserved={
                      (live.stats ?? EMPTY_LIVE_STATS).appointmentsReserved
                    }
                    finished={
                      (live.stats ?? EMPTY_LIVE_STATS).appointmentsFinished
                    }
                    cancelled={
                      (live.stats ?? EMPTY_LIVE_STATS).appointmentsCancelled
                    }
                  />
                </>
              ) : (
                <p className="rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
                  Cargando cifras del día…
                </p>
              )
            ) : (
              <>
                <AppointmentCounters
                  title="Tus citas de hoy"
                  reserved={myToday.reserved}
                  finished={myToday.finished}
                  cancelled={myToday.cancelled}
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SummaryCard
                    icon={Scissors}
                    label="Servicios de hoy"
                    value={myToday.services}
                    subtitle="Sin contar anulados"
                    color="indigo"
                  />
                  <SummaryCard
                    icon={Coins}
                    label="Mi comisión de hoy"
                    value={formatCurrency(myToday.payout)}
                    subtitle="Lo que te corresponde hoy"
                    color="emerald"
                  />
                </div>
              </>
            )}
          </div>

          {showCash && <RecentPaymentsTable payments={payments} limit={5} />}
        </div>

        <div
          id="quick-actions-panel"
          className="order-1 shrink-0 lg:order-2 lg:w-72"
        >
          <QuickActions actions={quickActions} title="Accesos rápidos" />
        </div>
      </div>

      <OpenBoxModal
        isOpen={showOpen}
        onClose={() => setShowOpen(false)}
        onConfirm={handleOpen}
        branchName={branch?.name}
        isSubmitting={isOpening}
      />
      <CloseBoxModal
        isOpen={showClose}
        onClose={() => setShowClose(false)}
        onConfirm={handleClose}
        stats={live.stats}
        isSubmitting={isClosing}
      />
    </div>
  );
}
