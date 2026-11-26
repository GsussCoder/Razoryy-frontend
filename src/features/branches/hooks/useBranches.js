import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../../contexts/ToastContext";
import { branchesApi } from "../services/branchesApi";

export function useBranches() {
  const { showSuccess, showError } = useToast();
  const [branches, setBranches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await branchesApi.getAll();
      setBranches(response || []);
    } catch (err) {
      setError(err.message || "Error al cargar las sucursales");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const changeState = async (branchId) => {
    setIsToggling(true);

    try {
      await branchesApi.changeBranchState(branchId);
      await refetch();

      showSuccess("Estado de sucursal cambiado.");
    } catch (err) {
      showError(err.message || "Error al cambiar estado");
      throw err;
    } finally {
      setIsToggling(false);
    }
  };

  return { branches, isLoading, isToggling, error, refetch, changeState };
}
