import { useState } from "react";
import { useToast } from "../../../contexts/ToastContext";
import { branchesApi } from "../services/branchesApi";

export function useCreateBranch() {
  const { showSuccess, showError } = useToast();
  const [creating, setCreating] = useState(false);

  const createBranch = async (payload) => {
    setCreating(true);

    try {
      const created = await branchesApi.createBranch(payload);

      showSuccess(
        "Sucursal " + payload.name + " ha sido creada correctamente.",
      );

      return created;
    } catch (err) {
      showError(err.message || "error al crear");
      throw err;
    } finally {
      setCreating(false);
    }
  };

  return { createBranch, creating };
}
