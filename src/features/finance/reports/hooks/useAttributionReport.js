import { useCallback, useEffect, useState } from "react";
import { paymentsApi } from "../../payments/services/paymentsApi";

/**
 * Reporte de atribución (quién registró a nombre de quién) para una sucursal y un rango de fechas.
 * El backend exige `from` y `to`; si el rango es inválido no se consulta.
 */
export function useAttributionReport({ branchId, from, to }) {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const validRange = Boolean(from && to && from <= to);

  const refetch = useCallback(async () => {
    if (!validRange || !branchId) {
      setRows([]);
      return;
    }
    setIsLoading(true);
    try {
      setRows(await paymentsApi.getAttributionReport({ branchId, from, to }));
      setError("");
    } catch (err) {
      setRows([]);
      setError(err.message || "No se pudo cargar el reporte de atribución.");
    } finally {
      setIsLoading(false);
    }
  }, [branchId, from, to, validRange]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { rows, isLoading, error, refetch, validRange };
}
