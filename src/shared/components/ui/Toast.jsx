import { useEffect, useState, useRef } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { useBranding } from "../../../contexts/BrandingContext";

export default function Toast({
  id,
  message,
  type = "info",
  duration = 5000,
  onDismiss,
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [dragX, setDragX] = useState(0);
  const dragStartX = useRef(null);
  const timerRef = useRef(null);

  const STYLES = {
    success: {
      Icon: CheckCircle2,
      border: `color-mix(in srgb, ${primaryColor} 30%, transparent)`,
      bg: `color-mix(in srgb, ${primaryColor} 10%, transparent)`,
      iconStyle: { color: primaryColor },
      barStyle: { backgroundColor: primaryColor },
    },
    error: {
      Icon: XCircle,
      border: "border-rose-500/30",
      bg: "bg-rose-500/10",
      icon: "text-rose-400",
      bar: "bg-rose-500",
    },
    warning: {
      Icon: AlertTriangle,
      border: "border-amber-500/30",
      bg: "bg-amber-500/10",
      icon: "text-amber-400",
      bar: "bg-amber-500",
    },
    info: {
      Icon: Info,
      border: "border-slate-700/50",
      bg: "bg-slate-800",
      icon: "text-slate-300",
      bar: "bg-slate-500",
    },
  };

  const style = STYLES[type] || STYLES.info;
  const { Icon } = style;

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const close = () => {
    setLeaving(true);
    setTimeout(() => onDismiss(id), 200);
  };

  useEffect(() => {
    if (duration <= 0) return;
    timerRef.current = setTimeout(close, duration);
    return () => clearTimeout(timerRef.current);
  }, [duration]);

  const handleTouchStart = (e) => {
    dragStartX.current = e.touches[0].clientX;
    clearTimeout(timerRef.current);
  };
  const handleTouchMove = (e) => {
    if (dragStartX.current === null) return;
    setDragX(e.touches[0].clientX - dragStartX.current);
  };
  const handleTouchEnd = () => {
    if (Math.abs(dragX) > 100) close();
    else {
      setDragX(0);
      timerRef.current = setTimeout(close, duration);
    }
    dragStartX.current = null;
  };

  return (
    <div
      role="alert"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        transform: `translateX(${dragX}px)`,
        opacity:
          dragX !== 0 ? Math.max(1 - Math.abs(dragX) / 200, 0.3) : undefined,
        borderColor: style.border?.includes("color-mix")
          ? style.border
          : undefined,
      }}
      className={`relative w-full overflow-hidden rounded-xl border ${style.border?.includes("color-mix") ? "" : style.border} ${style.bg} shadow-lg shadow-black/40 backdrop-blur-md transition-all duration-200 ease-out ${
        visible && !leaving
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-2"
      }`}
    >
      <div className="flex items-start gap-3 p-4">
        <Icon
          className={`h-5 w-5 shrink-0 mt-0.5 ${style.icon}`}
          style={style.iconStyle}
        />
        <p className="flex-1 text-sm text-slate-200 leading-snug">{message}</p>
        <button
          onClick={close}
          aria-label="Cerrar notificación"
          className="-m-1 shrink-0 p-1 text-slate-500 transition-colors hover:text-slate-300"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {duration > 0 && (
        <div className="h-1 w-full bg-slate-950/50">
          <div
            className={`h-full ${style.bar}`}
            style={{
              animation: `toast-progress ${duration}ms linear forwards`,
              ...style.barStyle,
            }}
          />
        </div>
      )}
    </div>
  );
}
