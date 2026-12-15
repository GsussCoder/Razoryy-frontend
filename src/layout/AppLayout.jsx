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
        `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
          isActive
            ? "bg-slate-800/80 text-white shadow-sm"
            : "text-slate-400 hover:translate-x-0.5 hover:bg-slate-800/50 hover:text-slate-100"
        }`
      }
      style={({ isActive }) =>
        isActive
          ? { boxShadow: `inset 0 0 0 1px ${branding.primaryColor}22` }
          : undefined
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full"
              style={{ backgroundColor: branding.primaryColor }}
            />
          )}
          <item.icon
            className={`h-4 w-4 shrink-0 transition-colors ${
              isActive ? "" : "text-slate-500 group-hover:text-slate-300"
            }`}
            style={isActive ? { color: branding.primaryColor } : undefined}
          />
          <span className="truncate">{item.label}</span>
        </>
      )}
    </NavLink>
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 lg:flex-row">
      {/* Header móvil */}
      <header
        className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-slate-800 bg-slate-900 px-4 lg:hidden"
        onClick={(e) => {
          // Si el drawer está abierto y el click no fue en el botón hamburguesa, cerramos.
          if (sidebarOpen && !e.target.closest("button")) {
            setSidebarOpen(false);
          }
        }}
      >
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? "Cerrar menú" : "Abrir menú"}
          className="rounded-lg p-2 text-slate-300 transition-all hover:bg-slate-800/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20 active:scale-95"
        >
          {sidebarOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>

        <div className="flex min-w-0 items-center gap-2.5">
          <h1 className="truncate text-sm font-bold text-white">
            {branding.barberName || "Razoryy"}
          </h1>
          {branding.logo ? (
            <img
              src={branding.logo}
              alt="Logo"
              className="h-8 w-8 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
            />
          ) : (
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow"
              style={{ backgroundColor: branding.primaryColor }}
            >
              <Scissors className="h-4 w-4 text-white" />
            </div>
          )}
        </div>
      </header>

      {/* Sidebar desktop + drawer móvil */}
      <aside
        className={`fixed bottom-0 left-0 top-14 z-40 flex h-[calc(100dvh-3.5rem)] w-64 flex-col border-r border-slate-800 bg-linear-to-b from-slate-900 to-slate-950 transition-transform duration-200 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Cabecera desktop */}
        <div className="hidden shrink-0 items-center gap-3 border-b border-slate-800 p-4 lg:flex">
          {branding.logo ? (
            <img
              src={branding.logo}
              alt="Logo"
              className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-white/10"
            />
          ) : (
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-lg"
              style={{ backgroundColor: branding.primaryColor }}
            >
              <Scissors className="h-5 w-5 text-white" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-white">
              {branding.barberName || "Razoryy"}
            </h1>
            <p className="mt-0.5 truncate text-[11px] uppercase tracking-wider text-slate-500">
              {roleLabel}
            </p>
          </div>
        </div>

        {/* Info usuario en drawer móvil */}
        <div className="shrink-0 border-b border-slate-800 bg-slate-950/40 px-4 py-3 lg:hidden">
          <p className="truncate text-sm font-medium text-white">
            {user?.name}
          </p>
          <p className="truncate text-[11px] uppercase tracking-wider text-slate-500">
            {roleLabel}
          </p>
        </div>

        {/* Navegación */}
        <nav
          id="sidebar-navigation"
          className="flex-1 space-y-6 overflow-y-auto px-3 py-4"
        >
          {topNavSections.map((section, idx) => (
            <div key={section.title || `section-${idx}`} className="space-y-1">
              {section.title && (
                <div className="mb-2 flex items-center gap-2 px-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                    {section.title}
                  </p>
                  <span className="h-px flex-1 bg-slate-800/60" />
                </div>
              )}
              {section.items.map(renderNavLink)}
            </div>
          ))}
        </nav>

        {/* Footer: bottom nav + logout */}
        <div className="shrink-0 space-y-1 border-t border-slate-800 bg-slate-950/60 p-3">
          {bottomNavItems.map(renderNavLink)}
          <button
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium text-slate-400 transition-all hover:border-rose-500/20 hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
          >
            <LogOut className="h-4 w-4 shrink-0 text-rose-400/80" />
            <span>Salir del sistema</span>
          </button>
        </div>
      </aside>

      {/* Overlay móvil */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Contenido */}
      <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 bg-slate-950 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
