import { useCallback, useEffect, useState } from "react";
import { payrollsApi } from "../services/payrollsApi";

export function usePayrolls() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await payrollsApi.getPending();
      setData(response || []);
      setError("");
    } catch (err) {
      setError(err.message || "Error al cargar liquidaciones.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, isLoading, error, refetch };
}
