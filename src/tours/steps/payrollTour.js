export function createPayrollTour({ isMobile }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";

  const addStep = (selector, title, description) => {
    if (!document.querySelector(selector)) return;

    steps.push({
      element: selector,
      popover: {
        title,
        description,
        side,
      },
    });
  };

  addStep(
    "#panel-payroll",
    "💰 Liquidaciones de nómina",
    "Desde aquí administras las comisiones de los empleados. Puedes generar liquidaciones por períodos, registrar pagos y consultar los saldos pendientes.",
  );

  addStep(
    "#payroll-summary",
    "📊 Resumen de nómina",
    "Estos indicadores muestran cuántas liquidaciones están pendientes, cuánto dinero falta por pagar y cuánto se ha pagado en total.",
  );

  addStep(
    "#payroll-create",
    "➕ Nueva liquidación",
    "Genera una liquidación seleccionando un empleado y un período. Antes de guardarla puedes calcular una vista previa de las comisiones. El sistema evita períodos que se crucen con liquidaciones existentes.",
  );

  addStep(
    "#payroll-filters",
    "🔎 Filtrar liquidaciones",
    "Cambia entre Pendientes, Pagadas y Todas para consultar las liquidaciones según su estado.",
  );

  addStep(
    "#payroll-table",
    "📋 Historial de liquidaciones",
    "Consulta el empleado, período, total ganado, monto pagado y saldo pendiente. Puedes buscar por empleado. Las liquidaciones pendientes permiten registrar pagos; las que no tienen pagos registrados pueden eliminarse.",
  );

  return steps;
}
