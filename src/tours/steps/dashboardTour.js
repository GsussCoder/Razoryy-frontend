export function createDashboardTour({ isMobile }) {
  const steps = [];

  if (document.querySelector("#cash-box-banner")) {
    steps.push({
      element: "#cash-box-banner",
      popover: {
        title: "💰 Estado de la caja",
        description:
          "Aquí ves si la caja de tu sucursal está abierta. Sin una caja abierta no se pueden registrar cobros ni gastos. Puedes abrirla o cerrarla desde aquí si tienes permiso.",
        side: "bottom",
      },
    });
  }

  if (document.querySelector("#metrics-summary-grid")) {
    steps.push({
      element: "#metrics-summary-grid",
      popover: {
        title: "📊 Resumen del día",
        description:
          "Cifras en vivo del turno: lo cobrado (efectivo + transferencias), los gastos en efectivo, el efectivo esperado en el cajón y las citas del día. Usa el botón de actualizar para traer los datos más recientes.",
        side: "bottom",
      },
    });
  }

  if (document.querySelector("#quick-actions-panel")) {
    steps.push({
      element: "#quick-actions-panel",
      popover: {
        title: "⚡ Accesos rápidos",
        description:
          "Atajos a las acciones que más vas a usar: cobrar (POS), ver la agenda, abrir cajas o consultar pagos. Cada botón respeta los permisos de tu cuenta.",
        side: isMobile ? "bottom" : "left",
      },
    });
  }

  return steps;
}
