import { useState } from "react";
import { useToast } from "../../../contexts/ToastContext";
import { branchesApi } from "../services/branchesApi";

export function useChangeBranchState() {
  const { showSuccess, showError } = useToast();
  const [isToggling, setIsToggling] = useState(false);

  const changeState = async (branchId) => {
    setIsToggling(true);

    try {
      await branchesApi.changeBranchState(branchId);

      showSuccess("Estado de sucursal cambiado.");
    } catch (err) {
      showError(err.message || "Error al cambiar estado");
      throw err;
    } finally {
      setIsToggling(false);
    }
  };

  return { changeState, isToggling };
}
