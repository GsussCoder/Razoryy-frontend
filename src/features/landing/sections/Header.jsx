import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import RazoryyLogo from "../../../assets/logo.svg";

const linkStyles =
  "relative px-3.5 py-2 text-sm text-slate-300 md:hover:text-white transition-colors cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent]";

export function Header({
  scrollToInit,
  scrollToAboutUs,
  scrollToContact,
  scrollToPrice,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (action) => {
    setIsOpen(false);
    if (action) action();
  };

  const navItems = [
    { label: "Inicio", action: scrollToInit },
    { label: "Nosotros", action: scrollToAboutUs },
    { label: "Planes", action: scrollToPrice },
    { label: "Contacto", action: scrollToContact },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || isOpen
          ? "bg-slate-950/85 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/20"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 group">
            <figure className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 p-1 group-hover:border-indigo-400/40 transition-colors">
              <img
                src={RazoryyLogo}
                alt="Logo de Razoryy"
                className="w-full h-full object-contain"
              />
            </figure>
            <span className="text-lg font-bold tracking-tight text-white">
              Razor<span className="text-indigo-400">yy</span>
            </span>
          </a>

          {/* Navegación Escritorio */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={item.action}
                className={linkStyles}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Acciones Escritorio */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="/login"
              className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Ya uso Razoryy
            </a>
            <a
              href="/register"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-medium rounded-xl inline-flex items-center justify-center transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
            >
              Prueba gratis 15 días
            </a>
          </div>

          {/* Contenedor Móvil */}
          <div className="flex items-center gap-2 md:hidden">
            <a
              href="/register"
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg transition-colors"
            >
              Prueba gratis
            </a>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
              aria-label="Abrir menú"
            >
              {isOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Menú Desplegable Móvil */}
        {isOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-white/10 flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.action)}
                className="w-full text-left px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              >
                {item.label}
              </button>
            ))}
            <a
              href="/login"
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-indigo-400 hover:text-indigo-300 hover:bg-white/5 rounded-lg transition-colors"
            >
              Ya uso Razoryy
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
