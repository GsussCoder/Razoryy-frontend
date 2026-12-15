export function createSettingsTour({ isMobile }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";

  if (document.querySelector("#panel-settings")) {
    steps.push({
      element: "#panel-settings",
      popover: {
        title: "⚙️ Configuración del negocio",
        description:
          "Personaliza la información y la identidad de tu negocio, configura los días y horarios de atención y consulta el plan de membresía asociado a tu negocio.",
        side,
      },
    });
  }

  if (document.querySelector("#settings-tabs")) {
    steps.push({
      element: "#settings-tabs",
      popover: {
        title: "🗂️ Secciones de configuración",
        description:
          "Utiliza «General» para administrar el nombre, logo y membresía de tu negocio. En «Horarios de atención» puedes definir qué días abre la barbería y sus franjas de apertura y cierre.",
        side,
      },
    });
  }

  if (document.querySelector("#business-name-form")) {
    steps.push({
      element: "#business-name-form",
      popover: {
        title: "🏪 Nombre del negocio",
        description:
          "Actualiza el nombre comercial de tu negocio y pulsa «Guardar» para aplicar el cambio. Este nombre se muestra tanto en el panel interno como en la página pública de reservas.",
        side,
      },
    });
  }

  if (document.querySelector("#logo-upload-section")) {
    steps.push({
      element: "#logo-upload-section",
      popover: {
        title: "🖼️ Identidad visual",
        description:
          "Sube o reemplaza el logo de tu negocio para personalizar su identidad visual. Se aceptan archivos JPG, PNG, SVG y WebP con un tamaño máximo de 2 MB.",
        side,
      },
    });
  }

  if (document.querySelector("#membership-card")) {
    steps.push({
      element: "#membership-card",
      popover: {
        title: "👑 Plan de membresía",
        description:
          "Consulta el plan que tiene actualmente tu barbería. Esta sección es informativa: para solicitar un cambio de plan debes contactar con el equipo de Razoryy.",
        side,
      },
    });
  }

  if (document.querySelector("#business-hours-content")) {
    steps.push({
      element: "#business-hours-content",
      popover: {
        title: "🕒 Horarios de atención",
        description:
          "Configura los horarios de funcionamiento de tu barbería para cada día de la semana. Puedes establecer una franja continua de apertura y cierre o desactivar los días en los que no prestas servicio.",
        side,
      },
    });
  }

  return steps;
}
