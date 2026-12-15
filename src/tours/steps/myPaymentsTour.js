export function createMyPaymentsTour({ isMobile }) {
  const steps = [];

  if (document.querySelector("#panel-my-payments")) {
    steps.push({
      element: "#panel-my-payments",
      popover: {
        title: "💵 Mis servicios y comisiones",
        description:
          "Aquí ves todos los servicios que has realizado, tanto de citas como sueltos. Cada fila muestra el valor del servicio, tu porcentaje de comisión y cuánto te corresponde. Los anulados aparecen tachados y no cuentan en los totales.",
        side: isMobile ? "bottom" : "right",
      },
    });
  }

  if (document.querySelector("#my-payments-kpi-grid")) {
    steps.push({
      element: "#my-payments-kpi-grid",
      popover: {
        title: "📊 Resumen de tu trabajo",
        description:
          "Servicios realizados: cuántos servicios hiciste en el período (sin contar anulados). Total facturado: la suma del valor de esos servicios. Mi comisión: lo que te corresponde según tu porcentaje.",
        side: "bottom",
      },
    });
  }

  if (document.querySelector("#my-payments-source-filters")) {
    steps.push({
      element: "#my-payments-source-filters",
      popover: {
        title: "📑 Filtrar por origen",
        description:
          "Cambia entre Todos, Citas y Servicios sueltos. Las citas se muestran en una sola fila con todos sus servicios y el nombre del cliente; los servicios sueltos aparecen uno por fila.",
        side: "bottom",
      },
    });
  }

  if (document.querySelector("#my-payments-table")) {
    steps.push({
      element: "#my-payments-table",
      popover: {
        title: "📋 Listado de servicios",
        description:
          "Cada fila muestra la fecha, el tipo (cita o servicio suelto), el nombre del servicio, el valor, tu comisión con su porcentaje y el estado. Usa el buscador para encontrar por servicio o cliente.",
        side: "top",
      },
    });
  }

  if (document.querySelector("#my-payments-table")) {
    steps.push({
      element: "#my-payments-table",
      popover: {
        title: "🔍 Ver el detalle",
        description:
          "Haz clic en 'Ver' en cualquier fila para ver el detalle completo del pago: los ítems, la comisión por ítem y el estado del pago. Si el pago está anulado, verás el motivo y quién lo anuló.",
        side: "left",
      },
    });
  }

  return steps;
}
