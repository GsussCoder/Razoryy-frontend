import { useCallback, useEffect, useState } from "react";
import { paymentsApi } from "../services/paymentsApi";
import { useToast } from "../../../../contexts/ToastContext";

/**
 * "Mis servicios": servicios que realizó el empleado (citas + sueltos) con su comisión.
 * Endpoint distinto, shape de respuesta distinta → no se unifica con usePayments.
 */
export function useMyServices({ enabled = true } = {}) {
  const { showError } = useToast();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    try {
      const response = await paymentsApi.getMyServices();
      setData(response);
      setError("");
    } catch (err) {
      setError(err.message || "Error al cargar los servicios.");
      showError("Error al cargar los servicios.");
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, isLoading, error, refetch };
}
