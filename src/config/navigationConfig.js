import {
  LayoutDashboard,
  CalendarDays,
  CalendarSearch,
  Users,
  ScissorsIcon,
  Package,
  DollarSign,
  Archive,
  Wallet,
  Settings,
  User,
  BanknoteArrowUp,
  ChartNoAxesCombinedIcon,
  Store,
  Receipt,
  Coins,
} from "lucide-react";
import { FEATURES } from "./permissions";

export const NAVIGATION_BY_ROLE = {
  admin: {
    roleLabel: "Administrador",
    top: [
      {
        title: null,
        items: [
          {
            to: "/dashboard",
            label: "Resumen general",
            icon: LayoutDashboard,
            feature: null,
          },
        ],
      },
      {
        title: "Operación diaria",
        items: [
          {
            to: "/agenda",
            label: "Agenda de citas",
            icon: CalendarDays,
            feature: FEATURES.NAV_APPOINTMENTS,
          },
          {
            to: "/appointments",
            label: "Gestión de citas",
            icon: CalendarSearch,
            feature: FEATURES.NAV_APPOINTMENTS,
          },
          {
            to: "/pos",
            label: "Punto de venta",
            icon: Wallet,
            feature: FEATURES.NAV_POS,
          },
          {
            to: "/boxes",
            label: "Arqueo de caja",
            icon: Archive,
            feature: FEATURES.NAV_BOXES,
          },
        ],
      },
      {
        title: "Finanzas y contabilidad",
        items: [
          {
            to: "/payments",
            label: "Historial de pagos",
            icon: DollarSign,
            feature: FEATURES.NAV_PAYMENTS,
          },
          {
            to: "/expenses",
            label: "Gestión de gastos",
            icon: BanknoteArrowUp,
            feature: FEATURES.NAV_EXPENSES,
          },
          {
            to: "/payroll",
            label: "Liquidaciones de nómina",
            icon: Coins,
            feature: FEATURES.NAV_PAYROLL,
          },
          {
            to: "/reports",
            label: "Informes y análisis",
            icon: ChartNoAxesCombinedIcon,
            feature: FEATURES.NAV_REPORTS,
          },
        ],
      },
      {
        title: "Administración",
        items: [
          {
            to: "/employees",
            label: "Equipo de trabajo",
            icon: Users,
            feature: FEATURES.NAV_EMPLOYEES,
          },
          {
            to: "/branches",
            label: "Sedes y sucursales",
            icon: Store,
            feature: FEATURES.NAV_BRANCHES,
          },
          {
            to: "/services",
            label: "Catálogo de servicios",
            icon: ScissorsIcon,
            feature: FEATURES.NAV_SERVICES,
          },
          {
            to: "/products",
            label: "Inventario de productos",
            icon: Package,
            feature: FEATURES.NAV_PRODUCTS,
          },
        ],
      },
    ],
    bottom: [
      { to: "/account", label: "Mi perfil", icon: User, feature: null },
      {
        to: "/settings",
        label: "Ajustes del negocio",
        icon: Settings,
        feature: FEATURES.NAV_SETTINGS,
      },
    ],
  },
  cashier: {
    roleLabel: "Cajero",
    top: [
      {
        title: null,
        items: [
          {
            to: "/dashboard",
            label: "Resumen general",
            icon: LayoutDashboard,
            feature: null,
          },
        ],
      },
      {
        title: "Operación diaria",
        items: [
          {
            to: "/agenda",
            label: "Agenda de citas",
            icon: CalendarDays,
            feature: FEATURES.NAV_APPOINTMENTS,
          },
          {
            to: "/pos",
            label: "Punto de venta",
            icon: Wallet,
            feature: FEATURES.NAV_POS,
          },
          {
            to: "/boxes",
            label: "Arqueo de caja",
            icon: Archive,
            feature: FEATURES.NAV_BOXES,
          },
        ],
      },
      {
        title: "Finanzas",
        items: [
          {
            to: "/payments",
            label: "Historial de pagos",
            icon: DollarSign,
            feature: FEATURES.NAV_PAYMENTS,
          },
          {
            to: "/expenses",
            label: "Gestión de gastos",
            icon: BanknoteArrowUp,
            feature: FEATURES.NAV_EXPENSES,
          },
        ],
      },
    ],
    bottom: [{ to: "/account", label: "Mi perfil", icon: User, feature: null }],
  },
  employee: {
    roleLabel: "Empleado",
    top: [
      {
        title: null,
        items: [
          {
            to: "/dashboard",
            label: "Resumen general",
            icon: LayoutDashboard,
            feature: null,
          },
        ],
      },
      {
        title: "Operación diaria",
        items: [
          {
            to: "/agenda",
            label: "Mi agenda",
            icon: CalendarDays,
            feature: FEATURES.NAV_APPOINTMENTS,
          },
          {
            to: "/appointments",
            label: "Gestión de citas",
            icon: CalendarSearch,
            feature: FEATURES.NAV_APPOINTMENTS,
          },
        ],
      },
      {
        title: "Mi historial",
        items: [
          {
            to: "/services",
            label: "Catálogo de servicios",
            icon: ScissorsIcon,
            feature: FEATURES.NAV_SERVICES,
          },
          {
            to: "/products",
            label: "Catálogo de productos",
            icon: Package,
            feature: FEATURES.NAV_PRODUCTS,
          },
        ],
      },
      {
        title: "Mi historial",
        items: [
          {
            to: "/my-payments",
            label: "Mis servicios",
            icon: Receipt,
            feature: FEATURES.VIEW_MY_PAYMENTS,
          },
          {
            to: "/my-payroll",
            label: "Mis liquidaciones",
            icon: Coins,
            feature: FEATURES.VIEW_MY_PAYROLL,
          },
        ],
      },
    ],
    bottom: [{ to: "/account", label: "Mi perfil", icon: User, feature: null }],
  },
  superadmin: {
    roleLabel: "Superadministrador",
    top: [
      {
        title: null,
        items: [
          {
            to: "/metrics",
            label: "Panel de métricas",
            icon: LayoutDashboard,
            feature: FEATURES.NAV_METRICS,
          },
          {
            to: "/barbershops",
            label: "Gestión de barberías",
            icon: Store,
            feature: FEATURES.NAV_TENANTS,
          },
          {
            to: "/users",
            label: "Gestión de usuarios",
            icon: Users,
            feature: FEATURES.NAV_USERS,
          },
        ],
      },
    ],
    bottom: [{ to: "/account", label: "Mi perfil", icon: User, feature: null }],
  },
};
