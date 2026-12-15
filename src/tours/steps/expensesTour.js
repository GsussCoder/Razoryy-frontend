export function createExpensesTour({ isMobile }) {
  const steps = [];

  if (document.querySelector("#panel-expenses")) {
    steps.push({
      element: "#panel-expenses",
      popover: {
        title: "🧾 Gestión de gastos",
        description:
          "Aquí ves y registras todas las salidas de dinero del negocio. La página tiene dos pestañas: una para gastos operativos (insumos, renta, servicios) y otra para los pagos de nómina que ya hiciste a tus empleados.",
        side: isMobile ? "bottom" : "right",
      },
    });
  }

  if (document.querySelector("#expenses-tabs")) {
    steps.push({
      element: "#expenses-tabs",
      popover: {
        title: "📑 Dos vistas de gastos",
        description:
          "Gastos Operativos muestra insumos, servicios, renta y otros gastos generales. Pagos de Salarios muestra los pagos de nómina ya registrados. Cambia de pestaña para ver cada tipo.",
        side: "bottom",
      },
    });
  }

  if (document.querySelector("#new-expense-button")) {
    steps.push({
      element: "#new-expense-button",
      popover: {
        title: "➕ Registrar un gasto",
        description:
          "Abre el formulario para registrar una salida de dinero: descripción, categoría, monto y método de pago. Si eliges efectivo, el gasto se descuenta de la caja abierta de la sucursal.",
        side: isMobile ? "bottom" : "left",
      },
    });
  }

  if (document.querySelector("#expenses-table")) {
    steps.push({
      element: "#expenses-table",
      popover: {
        title: "📋 Listado de gastos",
        description:
          "Cada fila es un gasto con su descripción, monto, método de pago y origen. El origen indica si el gasto salió de una caja (badge ámbar) o si fue un gasto general por fuera (badge gris).",
        side: "top",
      },
    });
  }

  if (document.querySelector("#expenses-payroll-banner")) {
    steps.push({
      element: "#expenses-payroll-banner",
      popover: {
        title: "💼 Pagos de nómina",
        description:
          "Los pagos a empleados no se registran aquí directamente: primero se genera una liquidación con las comisiones del período y luego se le registra el pago. Este botón te lleva a la sección de Liquidaciones.",
        side: "bottom",
      },
    });
  }

  return steps;
}
