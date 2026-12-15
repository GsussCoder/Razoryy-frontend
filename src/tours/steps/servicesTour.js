export function createServicesTour({ isMobile, canManage, role }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";
  const isEmployee = role === "employee";

  if (document.querySelector("#panel-services")) {
    steps.push({
      element: "#panel-services",
      popover: {
        title: "✂️ Catálogo de servicios",
        description: isEmployee
          ? "Consulta los servicios disponibles en tu negocio, sus precios y duración. Esta información permite conocer qué servicios se ofrecen al momento de atender una reserva."
          : "Administra el catálogo de servicios de tu barbería. Cada servicio tiene un nombre, descripción, precio, duración y sucursal asociada; esta información también se utiliza en las reservas públicas.",
        side,
      },
    });
  }

  if (canManage && document.querySelector("#new-service-button")) {
    steps.push({
      element: "#new-service-button",
      popover: {
        title: "➕ Registrar un servicio",
        description:
          "Crea un nuevo servicio indicando su nombre, sucursal, descripción opcional, precio y duración en minutos. Solo puedes asignarlo a una sucursal activa.",
        side,
      },
    });
  }

  if (document.querySelector("#services-table")) {
    steps.push({
      element: "#services-table",
      popover: {
        title: "📋 Catálogo registrado",
        description:
          "Consulta los servicios existentes y compara su sucursal, descripción, precio y duración. Utiliza el buscador para encontrar rápidamente un servicio por nombre o sucursal.",
        side,
      },
    });
  }

  if (canManage && document.querySelector("#services-table")) {
    steps.push({
      element: "#services-table",
      popover: {
        title: "⚙️ Editar o eliminar servicios",
        description:
          "En la columna Acciones puedes editar un servicio para actualizar sus datos o eliminarlo cuando ya no deba formar parte del catálogo. Revisa el servicio seleccionado antes de confirmar su eliminación.",
        side,
      },
    });
  }

  return steps;
}
