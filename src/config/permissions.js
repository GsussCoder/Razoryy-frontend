export const FEATURES = {
  // Navegación
  NAV_APPOINTMENTS: "nav:appointments",
  NAV_BRANCHES: "nav:branches",
  NAV_EMPLOYEES: "nav:employees",
  NAV_SERVICES: "nav:services",
  NAV_PRODUCTS: "nav:products",
  NAV_EXPENSES: "nav:expenses",
  NAV_PAYMENTS: "nav:payments",
  NAV_BOXES: "nav:boxes",
  NAV_POS: "nav:pos",
  NAV_REPORTS: "nav:reports",
  NAV_PAYROLL: "nav:payroll",
  NAV_SETTINGS: "nav:settings",
  NAV_TENANTS: "nav:tenants",
  NAV_METRICS: "nav:metrics",
  NAV_USERS: "nav:users",
  // Acciones
  MANAGE_EMPLOYEES: "action:manage_employees",
  MANAGE_SERVICES: "action:manage_services",
  MANAGE_PRODUCTS: "action:manage_products",
  VIEW_ALL_PAYMENTS: "action:view_all_payments",
  VIEW_ALL_BOXES: "action:view_all_boxes",
  VIEW_INCOME_STATS: "action:view_income_stats",
  VIEW_ACTIVE_EMPLOYEES: "action:view_active_employees",
  VIEW_ACTIVE_SERVICES: "action:view_active_services",
  VIEW_MY_PAYMENTS: "action:view_my_payments",
  VIEW_MY_PAYROLL: "action:view_my_payroll",
  BRAND_SETTINGS: "action:brand_settings",
  EDIT_APPOINTMENTS: "action:edit_appointments",
  CREATE_APPOINTMENTS: "action:create_appointments",
  // Caja y cobros
  /** Abrir y cerrar caja. El backend lo permite a cualquier usuario activo; la UI lo limita a ADMIN y CASHIER. */
  OPERATE_CASH_BOX: "action:operate_cash_box",
  /** Ver totales de la caja (efectivo, transferencias, gastos, esperado). */
  VIEW_CASH_STATS: "action:view_cash_stats",
  /** Cobrar una cita (el backend solo permite /complete a ADMIN y CASHIER). */
  CHARGE_APPOINTMENTS: "action:charge_appointments",
  /** Elegir a qué empleado se atribuye un servicio suelto: ADMIN y CASHIER; EMPLOYEE se auto-atribuye. */
  ATTRIBUTE_TO_OTHERS: "action:attribute_to_others",
  /** Anular pagos (solo ADMIN). */
  VOID_PAYMENTS: "action:void_payments",
  /** Reporte de atribución cajero ↔ empleado (solo ADMIN). */
  VIEW_ATTRIBUTION_REPORT: "action:view_attribution_report",
};

const ADMIN_PRO = [
  FEATURES.BRAND_SETTINGS, FEATURES.NAV_BRANCHES, FEATURES.NAV_EMPLOYEES, FEATURES.NAV_SERVICES,
  FEATURES.NAV_PRODUCTS, FEATURES.NAV_EXPENSES, FEATURES.NAV_PAYMENTS,
  FEATURES.NAV_BOXES, FEATURES.NAV_POS, FEATURES.NAV_REPORTS, FEATURES.NAV_PAYROLL, FEATURES.NAV_SETTINGS, FEATURES.NAV_APPOINTMENTS,
  FEATURES.EDIT_APPOINTMENTS, FEATURES.CREATE_APPOINTMENTS, FEATURES.MANAGE_EMPLOYEES,
  FEATURES.MANAGE_SERVICES, FEATURES.MANAGE_PRODUCTS,
  FEATURES.VIEW_ALL_PAYMENTS, FEATURES.VIEW_INCOME_STATS,
  FEATURES.OPERATE_CASH_BOX, FEATURES.VIEW_CASH_STATS, FEATURES.CHARGE_APPOINTMENTS,
  FEATURES.ATTRIBUTE_TO_OTHERS, FEATURES.VOID_PAYMENTS, FEATURES.VIEW_ATTRIBUTION_REPORT,
];
// El EMPLOYEE no cobra (sin NAV_POS), no ve el estado de la caja (sin VIEW_CASH_STATS) y no finaliza citas.
const CASHIER_PRO = [
  FEATURES.NAV_APPOINTMENTS, FEATURES.NAV_PAYMENTS, FEATURES.NAV_BOXES, FEATURES.NAV_EXPENSES,
  FEATURES.NAV_POS, FEATURES.CREATE_APPOINTMENTS,
  FEATURES.OPERATE_CASH_BOX, FEATURES.VIEW_CASH_STATS, FEATURES.CHARGE_APPOINTMENTS,
  FEATURES.ATTRIBUTE_TO_OTHERS,
];

const EMPLOYEE_PRO = [
  FEATURES.NAV_APPOINTMENTS, FEATURES.CREATE_APPOINTMENTS, FEATURES.NAV_SERVICES, FEATURES.NAV_PRODUCTS,
  FEATURES.VIEW_INCOME_STATS, FEATURES.VIEW_MY_PAYMENTS, FEATURES.VIEW_MY_PAYROLL,
];

const ADMIN_SOLO = ADMIN_PRO.filter((f) => f !== FEATURES.NAV_BRANCHES);
const CASHIER_SOLO = CASHIER_PRO;
const EMPLOYEE_SOLO = EMPLOYEE_PRO;

const PERMISSIONS = {
  superadmin: { any: [FEATURES.NAV_METRICS, FEATURES.NAV_TENANTS, FEATURES.NAV_USERS] },
  admin: { solo: ADMIN_SOLO, pro: ADMIN_PRO, business: ADMIN_PRO },
  cashier: { solo: CASHIER_SOLO, pro: CASHIER_PRO, business: CASHIER_PRO },
  employee: { solo: EMPLOYEE_SOLO, pro: EMPLOYEE_PRO, business: EMPLOYEE_PRO },
};

export function hasPermission(role, membership, feature) {
  const rolePermissions = PERMISSIONS[role];
  if (!rolePermissions) return false;
  const plan = membership && rolePermissions[membership] ? membership : "any";
  return (rolePermissions[plan] || []).includes(feature);
}
