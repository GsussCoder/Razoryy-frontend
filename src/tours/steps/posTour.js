export function createPosTour({
  isMobile,
  gateState,
  mode,
  canCharge,
  canAttribute,
}) {
  const steps = [];
  const side = isMobile ? "bottom" : "right";

  const addStep = (selector, title, description) => {
    if (!document.querySelector(selector)) return;

    steps.push({
      element: selector,
      popover: { title, description, side },
    });
  };

  addStep(
    "#panel-pos",
    "🛒 Punto de venta",
    "Desde aquí registras los cobros del negocio. Puedes cobrar citas existentes, servicios sueltos o productos del inventario. Todos los cobros se registran en la sucursal seleccionada.",
  );

  addStep(
    "#pos-cashbox-status",
    "🗄️ Estado de la caja",
    "Consulta el estado de la caja de esta sucursal y sus indicadores. Para registrar cobros, debe existir una caja abierta.",
  );

  if (gateState !== "open") {
    addStep(
      "#pos-cashbox-gate",
      "🔒 Apertura de caja necesaria",
      gateState === "no-branch"
        ? "Primero selecciona la sucursal donde vas a operar. El punto de venta depende de la sucursal elegida."
        : "No hay una caja abierta en esta sucursal. Si tienes permisos, puedes abrirla desde aquí; de lo contrario, solicita a un administrador o cajero que lo haga.",
    );

    return steps;
  }

  addStep(
    "#pos-modes",
    "📂 Tipos de cobro",
    "Elige cómo registrar la venta: cobrar una cita que está en proceso, agregar servicios sueltos o vender productos del inventario.",
  );

  if (mode === "appointment" && canCharge) {
    addStep(
      "#pos-appointment-list",
      "📅 Citas pendientes de cobro",
      "Aquí aparecen las citas en proceso de esta sucursal. Selecciona una para consultar sus servicios, cliente, empleado y total. También puedes incluir citas de otros días.",
    );

    addStep(
      "#pos-appointment-checkout",
      "💳 Cobrar cita",
      "Revisa el detalle de la cita, selecciona el método de pago y utiliza el botón de cobro para finalizarla y registrar el pago.",
    );
  } else {
    addStep(
      mode === "product" ? "#pos-product-picker" : "#pos-service-picker",
      mode === "product"
        ? "📦 Catálogo de productos"
        : "✂️ Catálogo de servicios",
      mode === "product"
        ? "Busca productos disponibles y agrégalos al ticket. El sistema muestra el precio y el stock disponible; no permite agregar más unidades de las existentes."
        : canAttribute
          ? "Busca el servicio que vas a cobrar. Antes de agregarlo, selecciona el empleado al que se atribuirá. Puedes agregar varios servicios al mismo ticket."
          : "Busca el servicio que vas a cobrar y agrégalo al ticket. El sistema lo atribuye automáticamente a tu usuario.",
    );

    addStep(
      "#pos-ticket-panel",
      "🧾 Ticket actual",
      "Aquí se reúnen los servicios y productos agregados. Puedes revisar los importes, modificar cantidades de productos o quitar elementos antes de cobrar.",
    );

    addStep(
      "#pos-payment-method",
      "💳 Método de pago",
      "Selecciona si el cliente paga en efectivo o mediante transferencia. Este método se utilizará para registrar el cobro.",
    );

    addStep(
      "#pos-charge-button",
      "✅ Registrar cobro",
      "Comprueba el total y continúa para revisar la confirmación. El pago se registra cuando confirmas la operación.",
    );
  }

  return steps;
}
