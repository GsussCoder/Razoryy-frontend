import { useState } from "react";
import { authApi } from "../services/authApi";
import { useAuth } from "../../../contexts/AuthContext";

export function useRegisterGoogle() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const registerGoogle = async (payload) => {
    setError("");
    setIsLoading(true);
    try {
      const response = await authApi.registerGoogle(payload);
      // El backend ya dejó la cookie de sesión; aquí se hidrata el AuthContext igual que en useLogin.
      login(response);
      return response;
    } catch (err) {
      setError(err.message || "No se pudo completar el registro.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { registerGoogle, isLoading, error };
}
