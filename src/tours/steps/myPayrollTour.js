export function createMyPayrollTour({ isMobile }) {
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
    "#panel-my-payroll",
    "💰 Mis liquidaciones",
    "Aquí puedes consultar las comisiones que el negocio ha liquidado a tu nombre y revisar cuánto has ganado, cuánto has recibido y cuánto tienes pendiente por recibir.",
  );

  addStep(
    "#my-payroll-summary",
    "📊 Resumen de tus ingresos",
    "Total liquidado: suma de las comisiones incluidas en tus liquidaciones. Ya recibido: dinero que te han pagado. Por recibir: saldo que todavía está pendiente.",
  );

  addStep(
    "#my-payroll-table",
    "📋 Historial de liquidaciones",
    "Cada fila representa una liquidación de un período. Puedes consultar el rango de fechas, el total ganado, lo pagado, el saldo pendiente, su estado y la fecha del último pago registrado.",
  );

  return steps;
}
