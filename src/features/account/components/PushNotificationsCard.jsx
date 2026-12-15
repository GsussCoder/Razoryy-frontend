import { useEffect, useState } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";
import { suscribir, desuscribir } from "../../../push";

export function PushNotificationsCard() {
  const { granted } = useNotifications();
  const [subscribed, setSubscribed] = useState(null); // null = cargando

  useEffect(() => {
    if (granted === "granted") {
      navigator.serviceWorker.ready
        .then((reg) => reg.pushManager.getSubscription())
        .then((sub) => setSubscribed(!!sub))
        .catch(() => setSubscribed(false));
    } else {
      setSubscribed(false);
    }
  }, [granted]);

  const handleActivate = async () => {
    try {
      const permiso = await Notification.requestPermission();
      if (permiso !== "granted") return;
      await suscribir();
      setSubscribed(true);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUnsubscribe = async () => {
    try {
      await desuscribir();
      setSubscribed(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div id="push-notifications-card" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <h3 className="mb-2 flex items-center gap-2 text-base font-semibold text-white">
        <Bell className="h-5 w-5 text-slate-400" />
        Notificaciones
      </h3>
      <p className="mb-4 text-xs text-slate-400">
        Recibe alertas en tu navegador sin necesidad de tener la app abierta.
      </p>

      {granted === "unsupported" && (
        <p className="text-xs text-slate-500">Tu navegador no soporta notificaciones.</p>
      )}
      
      {granted === "denied" && (
        <p className="text-xs text-slate-500">Notificaciones bloqueadas. Actívalas en los ajustes del navegador.</p>
      )}

      {granted !== "unsupported" && granted !== "denied" && (
        <>
          {subscribed === null ? (
            <button disabled className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-sm font-medium text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verificando...
            </button>
          ) : subscribed ? (
            <button
              type="button"
              onClick={handleUnsubscribe}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2.5 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
            >
              <BellOff className="h-4 w-4" />
              Desactivar notificaciones
            </button>
          ) : (
            <button
              type="button"
              onClick={handleActivate}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
            >
              <Bell className="h-4 w-4" />
              Activar notificaciones
            </button>
          )}
        </>
      )}
    </div>
  );
}