export function createProductsTour({ isMobile }) {
  const steps = [];

  if (document.querySelector("#panel-products")) {
    steps.push({
      element: "#panel-products",
      popover: {
        title: "📦 Inventario de productos",
        description:
          "Aquí gestionas los productos que vendes (ceras, shampoo, etc.). El catálogo (nombre, precio) es único para todo el negocio, pero el stock se lleva por sucursal: cada sucursal tiene su propia cantidad disponible.",
        side: isMobile ? "bottom" : "right",
      },
    });
  }

  if (document.querySelector("#products-branch-selector")) {
    steps.push({
      element: "#products-branch-selector",
      popover: {
        title: "🏢 Sucursal activa",
        description:
          "Cambia de sucursal para ver y editar el stock correspondiente. Los KPIs y la columna de stock de la tabla se actualizan según la sucursal seleccionada.",
        side: isMobile ? "bottom" : "left",
      },
    });
  }

  if (document.querySelector("#products-kpi-grid")) {
    steps.push({
      element: "#products-kpi-grid",
      popover: {
        title: "📊 Resumen del inventario",
        description:
          "Productos activos: cuántos productos están disponibles para la venta. Stock disponible: suma de unidades en la sucursal activa. Sin stock: productos activos que ya no tienen unidades y no se pueden vender hasta reabastecerlos.",
        side: "bottom",
      },
    });
  }

  if (document.querySelector("#new-product-button")) {
    steps.push({
      element: "#new-product-button",
      popover: {
        title: "➕ Crear un producto",
        description:
          "Abre el formulario para añadir un producto al catálogo. Solo necesitas nombre, descripción opcional y precio. El stock se gestiona después, por sucursal (siguiente paso).",
        side: isMobile ? "bottom" : "left",
      },
    });
  }

  if (document.querySelector("#products-data-table")) {
    steps.push({
      element: "#products-data-table",
      popover: {
        title: "📋 Listado de productos",
        description:
          "Cada fila es un producto con su precio y el stock en la sucursal activa. Los productos inactivos aparecen tachados y no se pueden vender en el POS. Usa el buscador para filtrar por nombre.",
        side: "top",
      },
    });
  }

  if (document.querySelector("#products-data-table")) {
    steps.push({
      element: "#products-data-table",
      popover: {
        title: "🎚️ Ajustar stock",
        description:
          "Haz clic en la píldora de stock de cualquier fila para abrir el ajuste. Se abre un modal con botones + y − para cambiar la cantidad de esa sucursal. Si el stock es 0, el badge se pinta en rojo; si es 3 o menos, en ámbar.",
        side: "left",
      },
    });
  }

  if (document.querySelector("#products-data-table")) {
    steps.push({
      element: "#products-data-table",
      popover: {
        title: "✏️ Editar o desactivar",
        description:
          "En la columna de acciones puedes editar el nombre, precio y descripción del producto, o desactivarlo. Al desactivarlo, deja de aparecer en el POS pero conserva su historial. Puedes reactivarlo cuando quieras.",
        side: "left",
      },
    });
  }

  return steps;
}
