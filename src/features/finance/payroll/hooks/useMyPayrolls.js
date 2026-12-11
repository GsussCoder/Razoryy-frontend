import { useCallback, useEffect, useState } from "react";
import { payrollApi } from "../services/payrollApi";

/** Liquidaciones del propio usuario (EMPLOYEE). El backend filtra por la sesión, no por un id enviado. */
export function useMyPayrolls() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    setIsLoading(true);
    try {
      setData(await payrollApi.listMine());
      setError("");
    } catch (err) {
      setError(err.message || "No se pudieron cargar tus liquidaciones.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, isLoading, error, refetch };
}
