const TAB_DESCRIPTIONS = {
  summary: {
    title: "📊 Resumen del período",
    description:
      "Consulta los ingresos totales, los gastos y el balance neto. También puedes revisar los ingresos por día y el rendimiento de cada empleado.",
  },
  branches: {
    title: "🏢 Resultado por sucursal",
    description:
      "Compara el resultado de las sucursales durante el período: ventas, gastos, comisiones y utilidad estimada.",
  },
  today: {
    title: "🧾 Caja del día",
    description:
      "Consulta el estado de la caja de la sucursal seleccionada: total cobrado, efectivo, transferencias, gastos, efectivo esperado y estado de las citas de hoy.",
  },
  cash: {
    title: "🛡️ Control de cajas",
    description:
      "Revisa los cierres de caja del período, identifica sobrantes y faltantes, compara los resultados por cajero y abre el detalle de cada cierre.",
  },
  voided: {
    title: "🚫 Anulaciones",
    description:
      "Audita los cobros anulados: cuánto dinero se revirtió, quién realizó la anulación, quién registró el cobro y el motivo indicado.",
  },
  payroll: {
    title: "💰 Resumen de nómina",
    description:
      "Consulta por empleado cuánto se ha liquidado, cuánto se ha pagado y cuánto queda pendiente. Solo incluye liquidaciones existentes que se cruzan con el período.",
  },
  attribution: {
    title: "🔄 Atribución de servicios",
    description:
      "Comprueba qué cajero registró cada servicio y a qué empleado se le atribuyó. Las atribuciones cruzadas permiten detectar cuando son personas distintas.",
  },
};

export function createReportsTour({ isMobile, activeTab }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";

  if (document.querySelector("#panel-reports")) {
    steps.push({
      element: "#panel-reports",
      popover: {
        title: "📈 Informes y análisis",
        description:
          "Desde aquí puedes consultar el rendimiento financiero y operativo del negocio, revisar las cajas, analizar anulaciones y controlar la nómina.",
        side,
      },
    });
  }

  if (document.querySelector("#reports-date-filters")) {
    steps.push({
      element: "#reports-date-filters",
      popover: {
        title: "📅 Período del reporte",
        description:
          "Selecciona las fechas de inicio y fin para consultar la información del período. Por defecto se utiliza el mes en curso.",
        side,
      },
    });
  }

  if (document.querySelector("#reports-tabs")) {
    steps.push({
      element: "#reports-tabs",
      popover: {
        title: "🗂️ Secciones de reportes",
        description:
          "Aquí puedes cambiar entre las siete vistas: resumen del período, resultado por sucursal, caja del día, control de cajas, anulaciones, nómina y atribución de servicios. Cada sección muestra información diferente.",
        side,
      },
    });
  }

  if (document.querySelector("#reports-active-view")) {
    const currentView = TAB_DESCRIPTIONS[activeTab] ?? TAB_DESCRIPTIONS.summary;

    steps.push({
      element: "#reports-active-view",
      popover: {
        title: currentView.title,
        description: currentView.description,
        side,
      },
    });
  }

  return steps;
}
