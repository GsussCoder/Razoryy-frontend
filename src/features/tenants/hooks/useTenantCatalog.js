import { useCallback, useEffect, useState } from "react";
import { tenantsApi } from "../services/tenantsApi";

// Caché por slug en memoria: el catálogo (sucursales, empleados activos y servicios activos) se pide una vez por
// sesión y lo comparten el POS, la agenda y el selector de sucursal. `refetch` lo fuerza.
const cache = new Map();

const EMPTY = Object.freeze({ tenantId: null, tenantName: "", slug: "", services: [], employees: [], branches: [] });

export function useTenantCatalog(slug) {
  const [catalog, setCatalog] = useState(() => (slug && cache.get(slug)) || EMPTY);
  const [isLoading, setIsLoading] = useState(Boolean(slug) && !cache.has(slug));
  const [error, setError] = useState("");

  const load = useCallback(
    async (force = false) => {
      if (!slug) return;
      if (!force && cache.has(slug)) {
        setCatalog(cache.get(slug));
        setIsLoading(false);
        return;
      }
      if (!force) setCatalog(EMPTY);
      setIsLoading(true);
      try {
        const data = await tenantsApi.getPublicCatalog(slug);
        cache.set(slug, data);
        setCatalog(data);
        setError("");
      } catch (err) {
        setError(err.message || "No se pudo cargar el catálogo del negocio.");
      } finally {
        setIsLoading(false);
      }
    },
    [slug],
  );

  useEffect(() => {
    if (!slug) {
      setCatalog(EMPTY);
      setIsLoading(false);
      return;
    }
    load();
  }, [slug, load]);

  const refetch = useCallback(() => load(true), [load]);

  return { catalog, isLoading, error, refetch };
}
