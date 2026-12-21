import { useState } from "react";
import { telegramApi } from "../services/telegramApi";
import { useToast } from "../../../contexts/ToastContext";

export function useTelegramLink() {
  const { showSuccess, showError } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createLink = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = await telegramApi.createLink();
      // Abrimos Telegram en nueva pestaña
      window.open(url, "_blank", "noopener,noreferrer");
      showSuccess("Abre Telegram y pulsa Iniciar para conectar tu cuenta.");
      return url;
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "No se pudo generar el enlace de Telegram.";
      setError(msg);
      showError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createLink, loading, error, setError };
}
