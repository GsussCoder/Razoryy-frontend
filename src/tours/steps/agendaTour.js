export function createAgendaTour({ role, isMobile }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";
  const isEmployee = role === "employee";

  if (document.querySelector("#panel-agenda")) {
    steps.push({
      element: "#panel-agenda",
      popover: {
        title: isEmployee ? "📅 Tu agenda de trabajo" : "📅 Agenda de citas",
        description: isEmployee
          ? "Consulta las reservas asignadas a tu jornada, identifica qué clientes debes atender y abre cada cita para revisar sus servicios y gestionar las acciones disponibles."
          : "Consulta las reservas del negocio organizadas por semana. Revisa la actividad del equipo, identifica las citas pendientes y gestiona cada reserva desde su detalle.",
        side,
      },
    });
  }

  if (document.querySelector("#agenda-kpi-grid")) {
    steps.push({
      element: "#agenda-kpi-grid",
      popover: {
        title: "📊 Resumen de la semana",
        description:
          "Controla cuántas citas están programadas, cuántas corresponden a hoy, cuántas finalizaron y cuánto dinero se generó con las citas completadas durante la semana visible.",
        side,
      },
    });
  }

  if (document.querySelector("#week-navigator")) {
    steps.push({
      element: "#week-navigator",
      popover: {
        title: "🗓️ Navegar entre semanas",
        description:
          "Pulsa «Hoy» para regresar a la semana actual o utiliza las flechas para consultar las citas de semanas anteriores y posteriores. Los indicadores y el calendario se actualizan según la semana seleccionada.",
        side,
      },
    });
  }

  const mobileCalendar = document.querySelector("#calendar-mobile-view");
  const desktopCalendar = document.querySelector("#calendar-grid");

  const isVisible = (element) =>
    element &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility !== "hidden";

  const calendarSelector =
    isMobile && isVisible(mobileCalendar)
      ? "#calendar-mobile-view"
      : isVisible(desktopCalendar)
        ? "#calendar-grid"
        : isVisible(mobileCalendar)
          ? "#calendar-mobile-view"
          : null;

  if (calendarSelector) {
    steps.push({
      element: calendarSelector,
      popover: {
        title: isEmployee
          ? "✂️ Tus citas programadas"
          : "📋 Calendario del equipo",
        description: isEmployee
          ? "Selecciona un día para revisar tus reservas. Cada cita muestra el horario, cliente, servicios y estado; pulsa sobre ella para consultar el detalle y gestionar las acciones permitidas."
          : "Cada columna representa un día y cada fila una franja horaria. Selecciona cualquier cita para consultar los datos del cliente, profesional, servicios, importe y acciones disponibles según su estado.",
        side,
      },
    });
  }

  if (role !== "employee" && document.querySelector("#public-booking-link")) {
    steps.push({
      element: "#public-booking-link",
      popover: {
        title: "🔗 Enlace de reservas",
        description:
          "Comparte el enlace público de tu negocio para que los clientes puedan consultar los servicios disponibles y reservar sus propias citas. También puedes copiarlo para enviarlo por WhatsApp o publicarlo en redes sociales.",
        side,
      },
    });
  }

  return steps;
}
