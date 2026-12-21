import { Send, Loader2, AlertCircle, ExternalLink } from "lucide-react";
import { useBranding } from "../../../contexts/BrandingContext";
import { useTelegramLink } from "../hooks/useTelegramLink";

export function TelegramLinkCard() {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const { createLink, loading, error, setError } = useTelegramLink();

  const handleConnect = async () => {
    try {
      await createLink();
    } catch {
      // el hook ya setea error y muestra toast
    }
  };

  return (
    <div
      id="telegram-link-card"
      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6"
    >
      <h3 className="mb-2 flex items-center gap-2 text-base font-semibold text-white">
        <Send className="h-5 w-5 text-slate-400" />
        Conectar Telegram (Recomendado)
      </h3>
      <p className="mb-4 text-xs text-slate-400">
        Recibe notificaciones de citas y pagos directamente en Telegram. Genera
        un enlace temporal y pulsa <b>Iniciar</b> en el bot.
      </p>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleConnect}
        disabled={loading}
        style={{ backgroundColor: primaryColor }}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ExternalLink className="h-4 w-4" />
        )}
        {loading ? "Generando enlace..." : "Conectar Telegram"}
      </button>
    </div>
  );
}
