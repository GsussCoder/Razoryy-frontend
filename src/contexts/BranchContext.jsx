import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { useTenantCatalog } from "../features/tenants/hooks/useTenantCatalog";
import { usersApi } from "../features/employees/services/usersApi";

/**
 * Sucursal "activa" de la sesión. Casi todo el flujo de caja (live-stats, abrir caja, cobrar, inventario)
 * trabaja contra UNA sucursal, así que se resuelve una sola vez aquí.
 *
 * Cómo se resuelve la sucursal PROPIA del usuario (el login no devuelve branchId):
 *   1. user.branchId, si el backend lo envía.
 *   2. EMPLOYEE: su id aparece en la lista pública de empleados (que trae branchId).
 *   3. ADMIN: GET /api/users (solo ADMIN) devuelve su sucursal.
 *   4. Si el negocio tiene una sola sucursal activa, esa.
 *   5. Si no se puede deducir (p. ej. CASHIER con varias sucursales) se pide elegirla una vez; queda guardada.
 *
 * TODO(MVP-back): agregar `branchId` a LoginResponse eliminaría los pasos 2-5 y esta lógica casi completa.
 */

const BranchContext = createContext(null);
const OPERATIONAL_ROLES = ["admin", "cashier", "employee"];
const storageKey = (userId) => `razoryy:branch:${userId}`;

function readStoredBranch(userId) {
  try {
    return localStorage.getItem(storageKey(userId));
  } catch {
    return null;
  }
}

function writeStoredBranch(userId, branchId) {
  try {
    if (branchId) localStorage.setItem(storageKey(userId), branchId);
    else localStorage.removeItem(storageKey(userId));
  } catch {
    // almacenamiento no disponible: la elección vive solo en memoria
  }
}

export function BranchProvider({ children }) {
  const { user } = useAuth();
  const isOperational = Boolean(user && OPERATIONAL_ROLES.includes(user.role));
  const { catalog, isLoading: catalogLoading, refetch: refetchCatalog } = useTenantCatalog(
    isOperational ? user?.barberSlug : null,
  );

  const [ownBranchId, setOwnBranchId] = useState(null);
  const [isResolvingOwn, setIsResolvingOwn] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState(null);

  // Restaura la elección guardada al cambiar de usuario.
  useEffect(() => {
    setSelectedBranchId(user?.id ? readStoredBranch(user.id) : null);
    setOwnBranchId(user?.branchId || null);
  }, [user?.id, user?.branchId]);

  // Resuelve la sucursal propia (pasos 2 y 3).
  useEffect(() => {
    if (!isOperational || user?.branchId) return undefined;
    let cancelled = false;

    if (user.role === "employee") {
      const me = catalog.employees.find((employee) => employee.id === user.id);
      if (me?.branchId) setOwnBranchId(me.branchId);
      return undefined;
    }

    if (user.role === "admin") {
      setIsResolvingOwn(true);
      usersApi
        .getAll()
        .then((users) => {
          const me = users.find((u) => u.id === user.id);
          if (!cancelled && me?.branch?.id) setOwnBranchId(me.branch.id);
        })
        .catch(() => {
          // sin permiso o sin red: se cae a los pasos 4-5
        })
        .finally(() => {
          if (!cancelled) setIsResolvingOwn(false);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [isOperational, user?.id, user?.role, user?.branchId, catalog.employees]);

  const branches = catalog.branches;
  const isValid = useCallback((id) => Boolean(id) && branches.some((b) => b.id === id), [branches]);

  const branchId = useMemo(() => {
    const selected = isValid(selectedBranchId) ? selectedBranchId : null;
    const own = isValid(ownBranchId) ? ownBranchId : null;
    const single = branches.length === 1 ? branches[0].id : null;
    // El ADMIN puede mirar cualquier sucursal; el resto queda en la suya salvo que no se pueda deducir.
    return user?.role === "admin" ? selected ?? own ?? single : own ?? single ?? selected;
  }, [user?.role, selectedBranchId, ownBranchId, branches, isValid]);

  const setBranchId = useCallback(
    (id) => {
      setSelectedBranchId(id);
      if (user?.id) writeStoredBranch(user.id, id);
    },
    [user?.id],
  );

  const isResolving = catalogLoading || isResolvingOwn;
  const canSwitchBranch = branches.length > 1 && (user?.role === "admin" || !ownBranchId);
  const needsBranchSelection = isOperational && !isResolving && !branchId && branches.length > 1;

  const value = useMemo(
    () => ({
      branchId,
      branch: branches.find((b) => b.id === branchId) ?? null,
      branches,
      setBranchId,
      canSwitchBranch,
      needsBranchSelection,
      isResolving,
      tenantId: catalog.tenantId,
      catalog,
      refetchCatalog,
    }),
    [branchId, branches, setBranchId, canSwitchBranch, needsBranchSelection, isResolving, catalog, refetchCatalog],
  );

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
}

export function useBranch() {
  const context = useContext(BranchContext);
  if (!context) throw new Error("useBranch debe usarse dentro de BranchProvider");
  return context;
}
