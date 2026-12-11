import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Carga genérica para los reportes de gestión: una consulta al montar, al cambiar los parámetros o al subir
 * `refreshKey` (botón de recarga de la página). Sin polling. Ignora respuestas viejas si los parámetros cambian
 * mientras hay una petición en vuelo.
 *
 *   const { data, isLoading, error, refetch } =
 *     useReportQuery(businessReportsApi.getCashControl, { startDate, endDate, branchId }, { enabled, refreshKey });
 */
export function useReportQuery(fetcher, params, { enabled = true, refreshKey = 0 } = {}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const fetcherRef = useRef(fetcher);
  const requestId = useRef(0);
  fetcherRef.current = fetcher;

  const paramsKey = JSON.stringify(params);

  const load = useCallback(async () => {
    const current = ++requestId.current;
    setIsLoading(true);
    try {
      const result = await fetcherRef.current(JSON.parse(paramsKey));
      if (current !== requestId.current) return;
      setData(result);
      setError("");
    } catch (err) {
      if (current !== requestId.current) return;
      setData(null);
      setError(err.message || "No se pudo cargar el reporte.");
    } finally {
      if (current === requestId.current) setIsLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    if (!enabled) {
      requestId.current += 1; // descarta lo que viniera en vuelo
      setIsLoading(false);
      return undefined;
    }
    load();
    return () => {
      requestId.current += 1;
    };
  }, [enabled, load, refreshKey]);

  return { data, isLoading, error, refetch: load };
}
