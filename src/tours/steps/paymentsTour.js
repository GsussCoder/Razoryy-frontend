export function createPaymentsTour({ isMobile }) {
  const steps = [];

  if (document.querySelector("#panel-payments")) {
    steps.push({
      element: "#panel-payments",
      popover: {
        title: "💵 Historial de pagos",
        description:
          "Aquí ves todos los cobros registrados en tu barbería. Cada pago se genera cuando cobras en el POS o al finalizar una cita. Los pagos anulados aparecen tachados y no cuentan en los reportes.",
        side: isMobile ? "bottom" : "right",
      },
    });
  }

  if (document.querySelector("#payments-status-filters")) {
    steps.push({
      element: "#payments-status-filters",
      popover: {
        title: "📑 Filtrar por estado",
        description:
          "Cambia entre Todos, Completados y Anulados. Los completados son los cobros activos que cuentan para la caja y los reportes; los anulados son pagos revertidos por un error.",
        side: "bottom",
      },
    });
  }

  if (document.querySelector("#payments-table")) {
    steps.push({
      element: "#payments-table",
      popover: {
        title: "📋 Listado de pagos",
        description:
          "Cada fila es un cobro con su fecha, quién lo registró, monto, método de pago y estado. Usa el buscador para encontrar un pago por empleado, método o estado.",
        side: "top",
      },
    });
  }

  if (document.querySelector("#payments-table")) {
    steps.push({
      element: "#payments-table",
      popover: {
        title: "🔍 Ver el detalle de un pago",
        description:
          "Haz clic en el botón 'Ver' de cualquier fila para abrir el detalle: verás los ítems cobrados (citas, servicios o productos), el empleado asignado y la comisión que se llevó. También verás el motivo y quién anuló el pago si está anulado.",
        side: "left",
      },
    });
  }

  if (document.querySelector("#payments-table")) {
    const hasVoidBtn = document.querySelector("button .lucide-ban");
    if (hasVoidBtn) {
      steps.push({
        element: "#payments-table",
        popover: {
          title: "🚫 Anular un pago",
          description:
            "Si un cobro fue un error, puedes anularlo desde el botón 'Anular'. Solo es posible mientras su caja siga abierta: los pagos anulados dejan de contar en los totales y reportes, pero se conservan para auditoría. La acción no se puede deshacer.",
          side: "left",
        },
      });
    }
  }

  return steps;
}
