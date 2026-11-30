import { useEffect, useId } from "react";
import { X } from "lucide-react";

/**
 * Componente Modal reutilizable (Sistema de Diseño Razoryy)
 *
 * @param {boolean} isOpen - Controla si el modal está visible
 * @param {function} onClose - Función llamada al cerrar el modal
 * @param {ReactNode} children - Contenido del modal
 * @param {string} title - Título del modal (opcional)
 * @param {string} subtitle - Subtítulo breve bajo el título (opcional)
 * @param {string} size - Tamaño del modal: 'sm', 'md', 'lg', 'xl', '2xl' (default: 'md')
 */
export default function Modal({
  isOpen,
  onClose,
  children,
  title = null,
  subtitle = null,
  size = "md",
}) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Contenedor del modal */}
      <div
        className={`relative z-10 flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in duration-200 ${
          sizeClasses[size] || sizeClasses.md
        }`}
      >
        {/* Header */}
        {title && (
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
            <div className="min-w-0">
              <h3
                id={titleId}
                className="text-lg font-bold tracking-tight text-white"
              >
                {title}
              </h3>
              {subtitle && (
                <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar modal"
              className="shrink-0 cursor-pointer rounded-xl border border-transparent p-1.5 text-slate-400 transition-colors hover:border-white/10 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 text-slate-200">
          {children}
        </div>
      </div>
    </div>
  );
}