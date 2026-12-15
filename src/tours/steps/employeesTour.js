export function createEmployeesTour({ role, isMobile, canManage }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";
  const isEmployee = role === "employee";

  if (document.querySelector("#panel-employees")) {
    steps.push({
      element: "#panel-employees",
      popover: {
        title: "👥 Gestión del equipo",
        description: isEmployee
          ? "Consulta la información de los integrantes del equipo, sus cargos, sucursales asignadas y estado de acceso."
          : "Administra los integrantes de tu negocio. Desde este panel puedes consultar su información, asignar sucursales, configurar comisiones y controlar el acceso al sistema.",
        side,
      },
    });
  }

  if (canManage && document.querySelector("#new-employee-button")) {
    steps.push({
      element: "#new-employee-button",
      popover: {
        title: "➕ Agregar empleado",
        description:
          "Registra un nuevo integrante indicando sus datos personales, correo, contraseña, teléfono, sucursal de trabajo y porcentaje de comisión. Necesitas una sucursal activa para completar el registro.",
        side,
      },
    });
  }

  if (document.querySelector("#employees-table")) {
    steps.push({
      element: "#employees-table",
      popover: {
        title: "📋 Directorio del equipo",
        description:
          "Consulta los integrantes registrados, sus datos de contacto, cargo, sucursal asignada y porcentaje de comisión. Utiliza el buscador para localizar rápidamente a una persona.",
        side,
      },
    });

    steps.push({
      element: "#employees-table",
      popover: {
        title: "⚙️ Roles y estado de acceso",
        description:
          "Identifica el cargo de cada integrante y utiliza el indicador de estado para activar o desactivar su acceso. Desde «Editar» puedes actualizar sus datos, cambiar su cargo entre empleado y cajero, modificar su comisión o reasignar su sucursal. No puedes desactivar tu propio usuario.",
        side,
      },
    });
  }

  return steps;
}
