import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { authApi } from "../features/auth/services/authApi";

const ROLE_MAP = {
  OWNER: "superadmin", // el backend reserva OWNER para operaciones de plataforma (tenants, todos los usuarios)
  ADMIN: "admin",
  CASHIER: "cashier",
  EMPLOYEE: "employee",
  SUPER_ADMIN: "superadmin", // TODO: el esquema actual no contempla superadministrador de plataforma.
};

const PLAN_MAP = {
  PRO: "pro",
  BUSINESS: "business",
};

function mapAuthResponse(response) {
  const plan = response.planName || response.plan || null;
  return {
    id: response.id,
    name: response.name,
    email: response.email,
    user: response.email,
    role: ROLE_MAP[response.role] || String(response.role || "").toLowerCase(),
    isActive: response.isActive,
    tenantId: response.tenantId || null,
    // LoginResponse aún no incluye branchId: BranchContext lo resuelve por otras vías. Si el backend lo agrega, se usa directo.
    branchId: response.branchId || null,
    barberName: response.tenantName || null,
    membership:
      PLAN_MAP[String(plan || "").toUpperCase()] ||
      (plan ? String(plan).toLowerCase() : null),
    barberSlug: response.tenantSlug || null,
    barbershopLogo: response.logoUrl || null,
    // TODO: Telegram se retiró del modelo vigente; reintroducir solo cuando se defina su flujo.
  };
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      try {
        // El backend determina si la sesión sigue siendo válida.
        const response = await authApi.me();

        if (cancelled) return;

        const userData = mapAuthResponse(response);

        setUser(userData);
        sessionStorage.setItem("authUser", JSON.stringify(userData));
      } catch (error) {
        if (cancelled) return;

        setUser(null);

        // Si la sesión ya no es válida, eliminamos la caché.
        if (error.status === 401 || error.status === 403) {
          sessionStorage.removeItem("authUser");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = (response) => {
    const userData = mapAuthResponse(response);
    setUser(userData);
    sessionStorage.setItem("authUser", JSON.stringify(userData));
    return userData;
  };

  const updateUser = (partialUser) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...partialUser };
      sessionStorage.setItem("authUser", JSON.stringify(next));
      return next;
    });
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      sessionStorage.removeItem("authUser");
    }
  };

  const value = useMemo(
    () => ({
      user,
      login,
      updateUser,
      logout,
      isAuthenticated: !!user,
      isLoading,
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
