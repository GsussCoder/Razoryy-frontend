import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Scissors, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useBranding } from "../contexts/BrandingContext";
import { usePermissions } from "../hooks/usePermissions";
import { useState, useEffect } from "react";
import { SidebarBridge } from "../tours/sidebarBridge";
import { usePageTour } from "../tours/usePageTour";
import { useBreakpoint } from "../tours/useBreakpoint";
import {
  createSidebarTour,
  closeMobileSidebarOnExit,
} from "../tours/steps/sidebarTour";

export default function AppLayout({
  topNavConfig = [],
  bottomNavConfig = [],
  roleLabel = "Usuario",
}) {
  const { user, logout } = useAuth();
  const { branding } = useBranding();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { can } = usePermissions();
  const isMobile = useBreakpoint();

  // Permite que el tour abra/cierre el drawer en móvil sin acoplar el motor de tours.
  useEffect(() => {
    SidebarBridge.register(
      () => setSidebarOpen(true),
      () => setSidebarOpen(false),
    );
    return () => SidebarBridge.unregister();
  }, []);

  // Cierra el drawer con Escape y bloquea el scroll del fondo en móvil.
  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    if (isMobile) document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [sidebarOpen, isMobile]);

  usePageTour("sidebar", () => createSidebarTour({ isMobile }), {
    onDestroyed: () => closeMobileSidebarOnExit(isMobile),
  });

  const filterItems = (items) =>
    items.filter((item) => !item.feature || can(item.feature));

  // Filtra los ítems de cada sección y descarta secciones vacías.
  const topNavSections = topNavConfig
    .map((section) => ({
      ...section,
      items: filterItems(section.items || []),
    }))
    .filter((section) => section.items.length > 0);

  const bottomNavItems = filterItems(bottomNavConfig);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const renderNavLink = (item) => (
    <NavLink
      key={item.to}
      to={item.to}
      onClick={() => setSidebarOpen(false)}
      className={({ isActive }) =>
        `relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? "bg-slate-800 text-white"
            : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full"
              style={{ backgroundColor: branding.primaryColor }}
            />
          )}
          <item.icon
            className="w-4.5 h-4.5 shrink-0"
            style={isActive ? { color: branding.primaryColor } : undefined}
          />
          <span className="truncate">{item.label}</span>
        </>
      )}
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row">
      {/* Header Mobile */}
      <header className="lg:hidden sticky top-0 z-50 h-14 flex items-center justify-between bg-slate-900 border-b border-slate-800 px-4 shadow-md">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? "Cerrar menú" : "Abrir menú"}
          className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors focus:outline-none"
        >
          {sidebarOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-sm font-bold text-white truncate">
            {branding.barberName || "Razoryy"}
          </h1>
          {branding.logo ? (
            <img
              src={branding.logo}
              alt="Logo"
              className="w-8 h-8 rounded-lg object-cover shrink-0"
            />
          ) : (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: branding.primaryColor }}
            >
              <Scissors className="w-4 h-4 text-white" />
            </div>
          )}
        </div>
      </header>

      {/* Sidebar Desktop y Mobile Drawer */}
      <aside
        className={`fixed lg:sticky top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen transform transition-transform duration-200 ease-in-out lg:transform-none pt-14 lg:pt-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Cabecera Desktop */}
        <div className="hidden lg:flex p-4 border-b border-slate-800 items-center gap-3">
          {branding.logo ? (
            <img
              src={branding.logo}
              alt="Logo"
              className="w-10 h-10 rounded-lg object-cover shrink-0"
            />
          ) : (
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: branding.primaryColor }}
            >
              <Scissors className="w-5 h-5 text-white" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-base font-bold text-white truncate">
              {branding.barberName || "Razoryy"}
            </h1>
            <p className="text-xs text-slate-400 truncate">
              {user?.name} · {roleLabel}
            </p>
          </div>
        </div>

        {/* Info de usuario en Mobile Drawer */}
        <div className="lg:hidden px-4 py-3 border-b border-slate-800 bg-slate-900/50">
          <p className="text-sm font-medium text-white truncate">
            {user?.name}
          </p>
          <p className="text-xs text-slate-400 truncate">{roleLabel}</p>
        </div>

        {/* Navegación con secciones */}
        <nav
          id="sidebar-navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        >
          {topNavSections.map((section, idx) => (
            <div key={section.title || `section-${idx}`} className="space-y-1">
              {section.title && (
                <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {section.title}
                </p>
              )}
              {section.items.map(renderNavLink)}
            </div>
          ))}
        </nav>

        {/* Navegación inferior y logout */}
        <div className="p-3 border-t border-slate-800 bg-slate-900 space-y-1">
          {bottomNavItems.map(renderNavLink)}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 text-red-400 hover:bg-red-950/40 hover:text-red-300 rounded-lg transition-colors text-sm font-medium cursor-pointer"
          >
            <LogOut className="w-4.5 h-4.5 shrink-0" />
            <span>Salir del sistema</span>
          </button>
        </div>
      </aside>

      {/* Overlay Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Contenido principal */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
}