function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export async function suscribir() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    throw new Error("Push no soportado");
  }

  const permiso = await Notification.requestPermission();
  if (permiso !== "granted") throw new Error("Permiso denegado");

  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();

  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(
        import.meta.env.VITE_VAPID_PUBLIC_KEY,
      ),
    });
  }

//   await fetch("/api/push/subscribe", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     credentials: "include",
//     body: JSON.stringify(sub),
//   });

  return sub;
}

export async function desuscribir() {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    await sub.unsubscribe();
    // await fetch("/api/push/unsubscribe", {
    //   method: "DELETE",
    //   headers: { "Content-Type": "application/json" },
    //   credentials: "include",
    //   body: JSON.stringify({ endpoint: sub.endpoint }),
    // });
  }
}
