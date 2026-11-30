import InstagramLogo from "../../../assets/icons/instagram-logo";

const linkStyles =
  "relative py-1.5 text-sm text-slate-400 hover:text-white transition-colors cursor-pointer select-none touch-manipulation [webkit-tap-highlight-color:transparent]";

export function Footer({
  scrollToInit,
  scrollToAboutUs,
  scrollToContact,
  scrollToPrice,
}) {
  return (
    <footer className="relative py-12 px-4 sm:px-6 lg:px-8 bg-slate-950/60">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10 text-center sm:text-left">
        {/* Marca */}
        <div className="flex flex-col items-center sm:items-start gap-3">
          <div className="flex gap-2.5 items-center">
            <figure className="w-9 h-9">
              <img src="/razoryy-icon.svg" alt="Razoryy logo" />
            </figure>
            <p className="font-bold text-lg text-white tracking-tight">
              Razor<span className="text-indigo-400">yy</span>
            </p>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
            Gestión inteligente para barberías y salones modernos.
          </p>
        </div>

        {/* Enlaces rápidos */}
        <div className="flex flex-col items-center sm:items-start">
          <h3 className="font-semibold text-white text-sm uppercase tracking-wider mb-3">
            Enlaces rápidos
          </h3>
          <div className="grid grid-cols-2 gap-8 sm:gap-12 text-center sm:text-left">
            {/* Columna 1: Navegación */}
            <div className="flex flex-col items-center sm:items-start gap-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Navegación
              </h3>
              <button onClick={() => scrollToInit()} className={linkStyles}>
                Inicio
              </button>
              <button onClick={() => scrollToAboutUs()} className={linkStyles}>
                Nosotros
              </button>
              <button onClick={() => scrollToPrice()} className={linkStyles}>
                Planes
              </button>
              <button onClick={() => scrollToContact()} className={linkStyles}>
                Contacto
              </button>
            </div>

            {/* Columna 2: Legal */}
            <div className="flex flex-col items-center sm:items-start gap-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Legal
              </h3>
              <a href="/terms" className={linkStyles}>
                Términos y condiciones
              </a>
              <a href="/privacy" className={linkStyles}>
                Política de privacidad
              </a>
            </div>
          </div>
        </div>

        {/* Redes sociales */}
        <div className="flex flex-col items-center sm:items-start">
          <h3 className="font-semibold text-white text-sm uppercase tracking-wider mb-3">
            Redes sociales
          </h3>
          <a
            href="https://www.instagram.com/razo_ryy/?hl=es"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-500/40 text-sm text-slate-300 hover:text-white transition-all"
          >
            <InstagramLogo className="w-5 h-5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
            Instagram
          </a>
        </div>

        {/* CTA */}
        <div className="flex flex-col items-center sm:items-start">
          <h3 className="font-semibold text-white text-sm uppercase tracking-wider mb-3">
            Empieza hoy
          </h3>
          <p className="text-slate-400 text-sm mb-4">
            Prueba todas las funciones sin costo durante 15 días.
          </p>
          <a
            href="/register"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-600/25 cursor-pointer"
          >
            Iniciar prueba gratis
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto text-center border-t border-white/5 pt-6">
        <p className="text-slate-500 text-xs">
          © 2026 Razoryy. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
