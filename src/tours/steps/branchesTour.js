export function createBranchesTour({ isMobile }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";

  if (document.querySelector("#panel-branches")) {
    steps.push({
      element: "#panel-branches",
      popover: {
        title: "🏢 Gestión de sucursales",
        description:
          "Administra las diferentes sedes de tu negocio. Cada sucursal tiene su propia ubicación y estado operativo, y puede utilizarse para organizar los servicios y el equipo de trabajo.",
        side,
      },
    });
  }

  if (document.querySelector("#new-branch-button")) {
    steps.push({
      element: "#new-branch-button",
      popover: {
        title: "➕ Registrar sucursal",
        description:
          "Crea una nueva sede indicando su nombre y ubicación: país, departamento, ciudad y dirección. El nombre y la dirección son obligatorios para completar el registro.",
        side,
      },
    });
  }

  if (document.querySelector("#branches-filters")) {
    steps.push({
      element: "#branches-filters",
      popover: {
        title: "🔎 Buscar y filtrar",
        description:
          "Encuentra sucursales por nombre o dirección. Utiliza los filtros «Todas», «Activas» e «Inactivas» para consultar únicamente las sedes que necesitas administrar.",
        side,
      },
    });
  }

  if (document.querySelector("#branches-table")) {
    steps.push({
      element: "#branches-table",
      popover: {
        title: "📋 Sucursales registradas",
        description:
          "Consulta las tarjetas de tus sucursales, sus nombres, ubicaciones y estado actual. Las sedes activas se identifican como operativas y las inactivas aparecen como pausadas.",
        side,
      },
    });

    steps.push({
      element: "#branches-table",
      popover: {
        title: "🔄 Activar o desactivar",
        description:
          "Utiliza el botón de cada tarjeta para cambiar el estado de una sucursal. Al desactivarla queda pausada; puedes volver a activarla cuando necesites que esté disponible para operar.",
        side,
      },
    });
  }

  return steps;
}
