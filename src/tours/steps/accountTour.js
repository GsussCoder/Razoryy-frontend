export function createAccountTour({ role, isMobile }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";
  const isEmployee = role === "employee";

  if (document.querySelector("#panel-account")) {
    steps.push({
      element: "#panel-account",
      popover: {
        title: "👤 Mi cuenta",
        description: isEmployee
          ? "Administra la seguridad de tu cuenta, configura las notificaciones del navegador y vuelve a consultar los tutoriales cuando necesites ayuda."
          : "Gestiona la seguridad de tu acceso a Razoryy, configura las notificaciones y consulta nuevamente los recorridos guiados del sistema.",
        side,
      },
    });
  }

  if (document.querySelector("#change-password-form")) {
    steps.push({
      element: "#change-password-form",
      popover: {
        title: "🔐 Cambiar contraseña",
        description:
          "Actualiza tu contraseña de acceso introduciendo una nueva clave y confirmándola. Ambas deben coincidir y tener al menos 6 caracteres para poder guardarse.",
        side,
      },
    });
  }

  if (document.querySelector("#push-notifications-card")) {
    steps.push({
      element: "#push-notifications-card",
      popover: {
        title: "🔔 Notificaciones push",
        description:
          "Activa las notificaciones del navegador para recibir alertas sin mantener abierta la aplicación. Puedes desactivarlas cuando quieras; necesitas conceder permiso al navegador para recibirlas.",
        side,
      },
    });
  }

  if (document.querySelector("#restart-tour-button")) {
    steps.push({
      element: "#restart-tour-button",
      popover: {
        title: "🎓 Reiniciar tutoriales",
        description:
          "Vuelve a ejecutar el recorrido de introducción del sistema. Se reinicia el progreso de los tours y se inicia nuevamente la cadena del menú lateral y el panel principal.",
        side,
      },
    });
  }

  return steps;
}
