import { useState } from "react";
import { authApi } from "../services/authApi";

export function useRegister() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const register = async (payload) => {
    setError("");
    setIsLoading(true);
    try {
      return await authApi.register(payload);
    } catch (err) {
      setError(err.message || "No se pudo registrar el negocio.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { register, isLoading, error };
}
