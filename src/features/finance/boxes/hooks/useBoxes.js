import { useCallback, useEffect, useState } from "react";
import { boxesApi } from "../services/boxesApi";
import { useToast } from "../../../../contexts/ToastContext";

export function useBoxes() {
  const { showSuccess, showError } = useToast();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    try {
      setData(await boxesApi.getAll());
    } catch (err) {
      showError(err.message || "Error al cargar las cajas.");
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  // Abre la caja de una sucursal. openingCash es opcional (el backend asume 0).
  const openBox = async ({ branchId, openingCash } = {}) => {
    setIsOpening(true);
    try {
      const response = await boxesApi.open({ branchId, openingCash });
      showSuccess("La caja se abrió correctamente.");
      await refetch();
      return response;
    } catch (err) {
      showError(err.message || "No se pudo abrir la caja.");
      throw err;
    } finally {
      setIsOpening(false);
    }
  };

  // Cierra la caja con el efectivo contado. Relanza el error para que el modal siga abierto.
  const closeBox = async (id, countedCash) => {
    setIsClosing(true);
    try {
      const response = await boxesApi.close(id, countedCash);
      showSuccess("Caja cerrada correctamente.");
      await refetch();
      return response;
    } catch (err) {
      showError(err.message || "No se pudo cerrar la caja.");
      throw err;
    } finally {
      setIsClosing(false);
    }
  };

  return { data, isLoading, isOpening, isClosing, refetch, openBox, closeBox };
}
