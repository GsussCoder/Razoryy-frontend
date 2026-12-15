export function createBoxesTour({ isMobile, canOperate }) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";

  if (document.querySelector("#panel-boxes")) {
    steps.push({
      element: "#panel-boxes",
      popover: {
        title: "🗄️ Control de cajas",
        description:
          "Administra la apertura, operación y cierre de caja de tu sucursal. Cada caja registra los movimientos del turno y conserva su historial para consultar los arqueos anteriores.",
        side,
      },
    });
  }

  if (document.querySelector("#cash-box-banner")) {
    steps.push({
      element: "#cash-box-banner",
      popover: {
        title: "💰 Estado de la caja",
        description:
          "Consulta si existe una caja abierta, a qué sucursal pertenece y cuál fue su efectivo inicial. Mientras esté abierta, podrás consultar los movimientos y cerrar el turno si tienes permiso.",
        side,
      },
    });
  }

  if (canOperate && document.querySelector("#open-box-button")) {
    steps.push({
      element: "#open-box-button",
      popover: {
        title: "➕ Abrir una caja",
        description:
          "Inicia un nuevo turno registrando el efectivo disponible en el cajón. El monto inicial es opcional: si lo dejas vacío, la caja comienza con $0.",
        side,
      },
    });
  }

  if (document.querySelector("#boxes-history-table")) {
    steps.push({
      element: "#boxes-history-table",
      popover: {
        title: "📋 Historial y detalles",
        description:
          "Consulta las aperturas y cierres anteriores, filtra por sucursal y revisa el estado, efectivo inicial, total cobrado y diferencias. Pulsa «Ver detalles» en una fila para consultar su reporte financiero.",
        side,
      },
    });
  }

  return steps;
}
