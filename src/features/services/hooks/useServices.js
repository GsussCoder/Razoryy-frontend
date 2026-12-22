import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../../contexts/ToastContext";
import { servicesApi } from "../services/servicesApi";

export function useServices() {
  const { showSuccess, showError } = useToast();
  const [data, setData] = useState([]);
  const [togglingId, setTogglingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await servicesApi.getAll();
      
      setData(response.map((service) => ({
        ...service,
        name: service.nameService,
      })));
      setError("");
    } catch (err) {
      setError(err.message || "Error al cargar los servicios.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const createService = async (serviceData) => {
    try {
      await servicesApi.create(serviceData);
      showSuccess("Servicio creado exitosamente");
      await refetch();
    } catch (err) {
      showError(err.message || "Error al crear servicio");
      throw err;
    }
  };

  const updateService = async (id, serviceData) => {
    try {
      await servicesApi.update(id, serviceData);
      showSuccess("Servicio actualizado exitosamente");
      await refetch();
    } catch (err) {
      showError(err.message || "Error al actualizar servicio");
      throw err;
    }
  };

  const toggleService = async (id) => {
    setTogglingId(id);
    try {
      await servicesApi.toggleActive(id);
      await refetch();
      showSuccess("Estado del servicio actualizado");
    } catch (err) {
      showError(err.message || "Error al cambiar el estado");
    } finally {
      setTogglingId(null);
    }
  };

  return { refetch, data, togglingId, isLoading, error, createService, updateService, toggleService };
}