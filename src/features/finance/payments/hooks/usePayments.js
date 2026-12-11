import { useCallback, useEffect, useState } from "react";
import { paymentsApi } from "../services/paymentsApi";
import { useToast } from "../../../../contexts/ToastContext";
import { useAuth } from "../../../../contexts/AuthContext";

/**
 * Historial de pagos.
 * - ADMIN/CASHIER: ve todos los del negocio (o filtra por empleado con `userId`).
 * - EMPLOYEE: ve solo los que registró.
 * - `scope: "mine"` fuerza el listado propio incluso siendo ADMIN/CASHIER.
 */
export function usePayments({
  scope = "auto",
  userId = null,
  enabled = true,
} = {}) {
  const { showError, showSuccess } = useToast();
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiding, setIsVoiding] = useState(false);
  const [error, setError] = useState("");

  // ADMIN/CASHIER con scope "auto" → el backend ya decide (ve todo).
  // EMPLOYEE o scope "mine" → el backend filtra por current user.
  // userId → ADMIN filtra por empleado específico.
  const effectiveUserId = userId || (scope === "mine" ? user?.id : null);

  const refetch = useCallback(async () => {
    if (!user || !enabled) return;
    setIsLoading(true);
    try {
      const response = await paymentsApi.list(effectiveUserId);
      setData(response);
      setError("");
    } catch (err) {
      setError(err.message || "Error al cargar los pagos.");
      showError("Error al cargar los pagos.");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, effectiveUserId, enabled, showError]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const voidPayment = async (id, reason) => {
    setIsVoiding(true);
    try {
      await paymentsApi.void(id, reason);
      showSuccess("Pago anulado correctamente.");
      await refetch();
    } catch (err) {
      showError(err.message || "No se pudo anular el pago.");
      throw err;
    } finally {
      setIsVoiding(false);
    }
  };

  return { data, isLoading, isVoiding, error, refetch, voidPayment };
}
