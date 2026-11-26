import { useCallback, useEffect, useState } from "react";
import { usersApi } from "../services/usersApi";
import { useToast } from "../../../contexts/ToastContext";

export function useEmployees() {
  const { showSuccess, showError } = useToast();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    try {
      setData(await usersApi.getAll());
      setError("");
    } catch (err) {
      setError(err.message || "Error al cargar empleados.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const changeState = async (id) => {
    setTogglingId(id);
    try {
      await usersApi.changeUserState(id);
      await refetch();
      showSuccess("Estado del usuario actualizado.");
    } catch (err) {
      showError(err.message || "No se pudo cambiar el estado.");
    } finally {
      setTogglingId(null);
    }
  };

  const editEmployee = async (payload) => {
    try {
      await usersApi.editEmployee(payload);
      await refetch();
      showSuccess("Empleado actualizado.");
    } catch (err) {
      showError(err.message || "Ha ocurrido un error");
      throw err;
    }
  };

  return {
    refetch,
    changeState,
    editEmployee,
    data,
    isLoading,
    error,
    togglingId,
  };
}
