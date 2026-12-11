import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../../contexts/ToastContext";
import { inventoryApi } from "../services/inventoryApi";

export function useInventory(branchId) {
  const { showSuccess, showError } = useToast();
  const [inventory, setInventory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    if (!branchId) {
      setInventory([]);
      return;
    }

    setIsLoading(true);
    setInventory([]);
    try {
      const response = await inventoryApi.getByBranch(branchId);
      setInventory(response || []);
      setError("");
    } catch (err) {
      setError(err.message || "Error al cargar el inventario.");
    } finally {
      setIsLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const setStock = async ({ productId, stock }) => {
    if (!branchId) return;

    setIsUpdating(true);
    try {
      await inventoryApi.setStock({ branchId, productId, stock });
      showSuccess("Stock actualizado exitosamente");
      await refetch();
    } catch (err) {
      showError(err.message || "Error al actualizar el stock");
      throw err;
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    inventory,
    isLoading,
    isUpdating,
    error,
    refetch,
    setStock,
  };
}
