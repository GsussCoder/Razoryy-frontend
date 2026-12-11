import { useCallback, useEffect, useState } from "react";
import { payrollApi } from "../services/payrollApi";
import { useToast } from "../../../../contexts/ToastContext";

/** Liquidaciones del negocio (ADMIN). Se cargan todas una vez; el filtro por estado se hace en la pantalla. */
export function usePayrolls({ enabled = true } = {}) {
  const { showSuccess, showError } = useToast();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    try {
      setData(await payrollApi.list());
      setError("");
    } catch (err) {
      setError(err.message || "No se pudieron cargar las liquidaciones.");
    } finally {
      setIsLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  // Relanzan el error para que el modal siga abierto si falla.
  const createPayroll = async (payload) => {
    try {
      const created = await payrollApi.create(payload);
      showSuccess("Liquidación generada correctamente.");
      await refetch();
      return created;
    } catch (err) {
      showError(err.message || "No se pudo generar la liquidación.");
      throw err;
    }
  };

  const deletePayroll = async (id) => {
    try {
      await payrollApi.remove(id);
      showSuccess("Liquidación eliminada.");
      await refetch();
    } catch (err) {
      showError(err.message || "No se pudo eliminar la liquidación.");
      throw err;
    }
  };

  return { data, isLoading, error, refetch, createPayroll, deletePayroll };
}
