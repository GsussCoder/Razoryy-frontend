import { createContext, useContext, useMemo, useState } from "react";
import { tenantsApi } from "../features/tenants/services/tenantsApi";
import { useAuth } from "./AuthContext";

const BrandingContext = createContext(null);

export function BrandingProvider({ children }) {
  const { user, updateUser } = useAuth();
  const [primaryColor, setPrimaryColor] = useState("#4f46e5");
  const tenantId = user?.tenantId || null;

  const branding = useMemo(() => ({
    primaryColor,
    logo: user?.barbershopLogo || null,
    barberName: user?.barberName || "Razoryy",
  }), [primaryColor, user?.barbershopLogo, user?.barberName]);

  const updatePrimaryColor = (color) => {
    setPrimaryColor(color);
    if (tenantId) sessionStorage.setItem(`brand:${tenantId}:primaryColor`, color);
  };

  const uploadLogo = async (file) => {
    const logoUrl = await tenantsApi.uploadLogo(file);
    updateUser({ barbershopLogo: logoUrl });
    return logoUrl;
  };

  const setBarberName = (name) => updateUser({ barberName: name });

  return (
    <BrandingContext.Provider value={{ branding, tenantId, setTenantId: () => {}, updatePrimaryColor, uploadLogo, setBarberName }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  const context = useContext(BrandingContext);
  if (!context) throw new Error("useBranding debe usarse dentro de BrandingProvider");
  return context;
}
