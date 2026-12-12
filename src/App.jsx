import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { lazy, Suspense } from "react";
import { useAuth } from "./contexts/AuthContext";
import { FEATURES } from "./config/permissions";
import { NAVIGATION_BY_ROLE } from "./config/navigationConfig";
import ProtectedRoute from "./shared/routing/ProtectedRoute";
import AppLayout from "./layout/AppLayout";
import TourProvider from "./tours/TourProvider";
import Landing from "./features/landing/pages/Landing";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import CompleteProfile from "./features/auth/pages/CompleteProfile";
import OAuthCallback from "./features/auth/pages/OAuthCallback"

const Booking = lazy(() => import("./features/bookings/pages/Booking"));
const Terms = lazy(() => import("./features/landing/pages/legal/Terms"));
const Privacy = lazy(() => import("./features/landing/pages/legal/Privacy"));
const UserAccount = lazy(
  () => import("./features/account/pages/UserAccountPage"),
);
const ScheduleCalendarPage = lazy(
  () => import("./features/appointments/pages/ScheduleCalendarPage"),
);
const AppointmentsPage = lazy(
  () => import("./features/appointments/pages/AppointmentsPage"),
);
const AdminExpenses = lazy(
  () => import("./features/finance/expenses/pages/ExpensesPage"),
);
const AdminPayments = lazy(
  () => import("./features/finance/payments/pages/PaymentsPage"),
);
const AdminBoxes = lazy(
  () => import("./features/finance/boxes/pages/BoxesPage"),
);
const PayrollPage = lazy(
  () => import("./features/finance/payroll/pages/PayrollPage"),
);
const MyPayrollPage = lazy(
  () => import("./features/finance/payroll/pages/MyPayrollPage"),
);
const MyPayments = lazy(
  () => import("./features/finance/payments/pages/MyPaymentsPage"),
);
const DashboardPage = lazy(
  () => import("./features/dashboard/pages/DashboardPage"),
);
const PosPage = lazy(() => import("./features/pos/pages/PosPage"));
const SuperAdminMetrics = lazy(
  () => import("./features/superadmin/pages/SuperAdminMetricsPage"),
);
const SuperAdminTenants = lazy(
  () => import("./features/superadmin/pages/SuperAdminTenantsPage"),
);
const SuperAdminUsers = lazy(
  () => import("./features/superadmin/pages/SuperAdminUsersPage"),
);
const AdminReports = lazy(
  () => import("./features/finance/reports/pages/ReportsPage"),
);
const BranchesPage = lazy(
  () => import("./features/branches/pages/BranchesPage"),
);
const EmployeesPage = lazy(
  () => import("./features/employees/pages/EmployeesPage"),
);
const ServicesPage = lazy(
  () => import("./features/services/pages/ServicesPage"),
);
const ProductsPage = lazy(
  () => import("./features/products/pages/ProductsPage"),
);
const SettingsPage = lazy(
  () => import("./features/settings/pages/SettingsPage"),
);

function DashboardView() {
  const { user } = useAuth();
  if (user?.role === "superadmin") return <SuperAdminMetrics />;
  if (["admin", "cashier", "employee"].includes(user?.role))
    return <DashboardPage />;
  return <Navigate to="/login" replace />;
}

function RoleBasedLayout() {
  const { user } = useAuth();
  const config = NAVIGATION_BY_ROLE[user?.role] || NAVIGATION_BY_ROLE.employee;

  return (
    <AppLayout
      topNavConfig={config.top}
      bottomNavConfig={config.bottom}
      roleLabel={config.roleLabel}
    />
  );
}

export default function App() {
  return (
    <Router>
      <TourProvider>
        <Suspense fallback={<div className="loading-spinner" />}>
          <Routes>
            {/* Rutas Públicas */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/oauth/callback" element={<OAuthCallback />} />
            <Route path="/register/complete" element={<CompleteProfile />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/booking/:barberSlug" element={<Booking />} />

            {/* Rutas Protegidas en Layout */}
            <Route
              element={
                <ProtectedRoute>
                  <RoleBasedLayout />
                </ProtectedRoute>
              }
            >
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardView />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <UserAccount />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/assigns"
                element={<Navigate to="/agenda" replace />}
              />
              <Route
                path="/appointments"
                element={
                  <ProtectedRoute>
                    <AppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/agenda"
                element={
                  <ProtectedRoute>
                    <ScheduleCalendarPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/branches"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_BRANCHES}>
                    <BranchesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employees"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_EMPLOYEES}>
                    <EmployeesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/services"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_SERVICES}>
                    <ServicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_REPORTS}>
                    <AdminReports />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/products"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_PRODUCTS}>
                    <ProductsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/expenses"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_EXPENSES}>
                    <AdminExpenses />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payroll"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_PAYROLL}>
                    <PayrollPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payments"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_PAYMENTS}>
                    <AdminPayments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/boxes"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_BOXES}>
                    <AdminBoxes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_SETTINGS}>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/register-payment"
                element={<Navigate to="/pos" replace />}
              />
              <Route
                path="/pos"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_POS}>
                    <PosPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-payroll"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.VIEW_MY_PAYROLL}>
                    <MyPayrollPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-payments"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.VIEW_MY_PAYMENTS}>
                    <MyPayments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/metrics"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_METRICS}>
                    <SuperAdminMetrics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/barbershops"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_TENANTS}>
                    <SuperAdminTenants />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <ProtectedRoute requiredFeature={FEATURES.NAV_USERS}>
                    <SuperAdminUsers />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </TourProvider>
    </Router>
  );
}
