import { useEffect, useState } from "react";
import { authApi } from "../services/authApi";

// Pide al backend los datos que Google ya verificó (correo, nombre, apellido).
// Falla (error) si no hay cookie de registro o ya venció (15 min).
export function useGooglePending() {
  const [pending, setPending] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    authApi
      .googlePending()
      .then((data) => {
        if (!cancelled) setPending(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "La sesión de Google expiró.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { pending, isLoading, error };
}
