import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import { FEATURES } from "./config/permissions";
import { NAVIGATION_BY_ROLE } from "./config/navigationConfig";
import Landing from "./features/landing/pages/Landing";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Booking from "./features/bookings/pages/Booking";
import ProtectedRoute from "./shared/routing/ProtectedRoute";
import AppLayout from "./layout/AppLayout";
import UserAccount from "./features/account/pages/UserAccountPage";
import ScheduleCalendarPage from "./features/appointments/pages/ScheduleCalendarPage";
import AdminExpenses from "./features/finance/expenses/pages/ExpensesPage";
import AdminPayments from "./features/finance/payments/pages/PaymentsPage";
import AdminBoxes from "./features/finance/boxes/pages/BoxesPage";
import PayrollPage from "./features/finance/payroll/pages/PayrollPage";
import MyPayrollPage from "./features/finance/payroll/pages/MyPayrollPage";
import MyPayments from "./features/finance/payments/pages/MyPaymentsPage";
import DashboardPage from "./features/dashboard/pages/DashboardPage";
import PosPage from "./features/pos/pages/PosPage";
import SuperAdminMetrics from "./features/superadmin/pages/SuperAdminMetricsPage";
import SuperAdminTenants from "./features/superadmin/pages/SuperAdminTenantsPage";
import SuperAdminUsers from "./features/superadmin/pages/SuperAdminUsersPage";
import AdminReports from "./features/finance/reports/pages/ReportsPage";
import TourProvider from "./tours/TourProvider";
import BranchesPage from "./features/branches/pages/BranchesPage";
import EmployeesPage from "./features/employees/pages/EmployeesPage";
import ServicesPage from "./features/services/pages/ServicesPage";
import Terms from "./features/landing/pages/legal/Terms";
import Privacy from "./features/landing/pages/legal/Privacy";
import ProductsPage from "./features/products/pages/ProductsPage";
import SettingsPage from "./features/settings/pages/SettingsPage";
import AppointmentsPage from "./features/appointments/pages/AppointmentsPage";

function DashboardView() {
  const { user } = useAuth();
  if (user?.role === "superadmin") return <SuperAdminMetrics />;
  if (["admin", "cashier", "employee"].includes(user?.role)) return <DashboardPage />;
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
      {/* TourProvider necesita estar DENTRO del Router (usa useLocation) */}
      <TourProvider>
        <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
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
          <Route path="/assigns" element={<Navigate to="/agenda" replace />} />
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

          {/* Cobro (POS) y pagos propios */}
          <Route path="/register-payment" element={<Navigate to="/pos" replace />} />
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

          {/* Rutas SuperAdmin */}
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
      </TourProvider>
    </Router>
  );
}
