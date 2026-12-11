import { useState } from "react";
import { authApi } from "../services/authApi";
import { useAuth } from "../../../contexts/AuthContext";

export function useLogin() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const doLogin = async (email, password) => {
    setError("");
    setIsLoading(true);
    try {
      const response = await authApi.login(email, password);
      if (!response.isActive) {
        setError("Tu cuenta está desactivada. Contacta al administrador.");
        return false;
      }
      login(response);
      return true;
    } catch (err) {
      setError(err.message || "Error al iniciar sesión. Verifica tus credenciales.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };
  return { doLogin, isLoading, error };
}
