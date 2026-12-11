import { useCallback, useEffect, useRef, useState } from "react";
import { boxesApi } from "../services/boxesApi";

/**
 * Estadísticas de la caja abierta de una sucursal. SIN polling: consulta una sola vez al montar (o al cambiar
 * de sucursal) y luego solo cuando se llama a `refetch()` (botón de actualizar o tras cobrar/abrir/cerrar).
 *
 *  - `stats === null` y `isReady === true`  → la sucursal NO tiene caja abierta.
 *  - `enabled: false` no consulta nada (p. ej. el EMPLOYEE no puede ver la caja).
 *  - Si un refresco falla se conservan los últimos datos y se expone `error`.
 *
 * TODO(MVP-back): live-stats solo cuenta citas RESERVED/FINISHED/CANCELLED; las CONFIRMED e IN_PROCESS
 * no aparecen en ningún contador.
 */
export function useLiveStats(branchId, { enabled = true } = {}) {
  const [stats, setStats] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    if (!branchId) return;
    const current = ++requestId.current;
    setIsRefreshing(true);
    try {
      const response = await boxesApi.liveStats(branchId);
      if (current !== requestId.current) return; // llegó una respuesta más nueva o cambió la sucursal
      setStats(response);
      setError("");
      setUpdatedAt(new Date());
      setIsReady(true);
    } catch (err) {
      if (current !== requestId.current) return;
      setError(err.message || "No se pudo actualizar el estado de la caja.");
      setIsReady(true);
    } finally {
      if (current === requestId.current) setIsRefreshing(false);
    }
  }, [branchId]);

  useEffect(() => {
    // Al cambiar de sucursal se descarta lo anterior para no mostrar cifras de otra caja.
    requestId.current += 1;
    setStats(null);
    setIsReady(false);
    setError("");
    setUpdatedAt(null);

    if (!branchId || !enabled) return undefined;

    load(); // una sola consulta por montaje / cambio de sucursal

    return () => {
      requestId.current += 1; // ignora respuestas que lleguen tras desmontar
    };
  }, [branchId, enabled, load]);

  return {
    stats,
    isReady,
    hasOpenBox: Boolean(stats),
    error,
    updatedAt,
    isRefreshing,
    refetch: load,
  };
}
