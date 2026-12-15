export function createAppointmentsTour({ role, isMobile }) {
  const isEmployee = role === "employee";
  const side = isMobile ? "bottom" : "right";
  const steps = [];

  if (document.querySelector("#panel-appointments")) {
    steps.push({
      element: "#panel-appointments",
      popover: {
        title: isEmployee ? "Tus citas" : "Gestión de citas",
        description: isEmployee
          ? "Aquí puedes consultar las citas que tienes asignadas y gestionar su atención."
          : "Desde este panel puedes supervisar las citas del negocio, consultar sus detalles y gestionar su estado.",
        side,
      },
    });
  }

  if (document.querySelector("#appointments-summary")) {
    steps.push({
      element: "#appointments-summary",
      popover: {
        title: "Resumen de actividad",
        description:
          "Consulta los ingresos de las citas finalizadas, los valores pendientes por cobrar, los ingresos cancelados y el ticket promedio del periodo seleccionado.",
        side,
      },
    });
  }

  if (document.querySelector("#appointments-filters")) {
    steps.push({
      element: "#appointments-filters",
      popover: {
        title: "Filtros de citas",
        description:
          "Filtra las citas por estado y periodo. Si tienes acceso a varias sucursales, también puedes seleccionar una sede específica. Los contadores muestran cuántas citas hay en cada estado.",
        side,
      },
    });
  }

  if (document.querySelector("#appointments-data-table")) {
    steps.push({
      element: "#appointments-data-table",
      popover: {
        title: "Listado de citas",
        description: isEmployee
          ? "Consulta la fecha, el cliente, los servicios, el estado y las acciones disponibles para cada cita. Usa «Ver» para consultar sus detalles."
          : "Busca citas por cliente, teléfono, servicio, empleado o sede. Desde las acciones puedes ver el detalle, confirmar, iniciar, finalizar y cobrar —cuando corresponda— o cancelar.",
        side,
      },
    });
  }

  return steps;
}
