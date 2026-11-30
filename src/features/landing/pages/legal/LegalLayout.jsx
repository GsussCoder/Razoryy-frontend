import { ArrowLeft } from "lucide-react";
import RazoryyLogo from "../../../../assets/logo.svg";

export default function LegalLayout({
  title,
  lastUpdated,
  alternateLink,
  children,
}) {
  return (
    <main className="relative min-h-screen bg-slate-950 text-slate-300 px-4 py-10 overflow-hidden">
      {/* Brillo ambiental de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-150 h-100 rounded-full bg-indigo-600/15 blur-3xl"
      />

      <div className="relative max-w-3xl mx-auto z-10">
        {/* Navegación superior */}
        <div className="mb-8 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al inicio
          </a>

          {alternateLink && (
            <a
              href={alternateLink.href}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              {alternateLink.label}
            </a>
          )}
        </div>

        {/* Logo */}
        <header className="mb-8 flex flex-col items-center text-center">
          <a href="/" className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 flex items-center justify-center">
              <img src={RazoryyLogo} alt="Razoryy" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Razor<span className="text-indigo-400">yy</span>
            </span>
          </a>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            Última actualización: {lastUpdated}
          </p>
        </header>

        {/* Tarjeta del documento */}
        <article className="rounded-2xl p-6 sm:p-10 bg-slate-900/70 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/40 space-y-8 text-sm leading-relaxed">
          {children}
        </article>

        <p className="text-center text-slate-500 text-xs mt-8">
          © 2026 Razoryy. Todos los derechos reservados.
        </p>
      </div>
    </main>
  );
}