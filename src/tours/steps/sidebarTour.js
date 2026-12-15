import { SidebarBridge } from "../sidebarBridge";

export function createSidebarTour({ isMobile }) {
  return [
    {
      element: "#sidebar-navigation",
      popover: {
        title: "🧭 Menú principal",
        description:
          "Desde aquí te mueves entre los módulos de tu barbería. El menú se adapta a tu rol: un empleado ve su agenda y sus comisiones; un administrador ve además cajas, finanzas y ajustes. Pasa el mouse por cada sección para descubrir qué puedes hacer.",
        side: isMobile ? "bottom" : "right",
        align: "start",
      },
      onHighlightStarted: () => {
        if (isMobile) SidebarBridge.open();
      },
    },
  ];
}

export function closeMobileSidebarOnExit(isMobile) {
  if (isMobile) SidebarBridge.close();
}
