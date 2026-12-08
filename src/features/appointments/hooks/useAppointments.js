import { useState, useEffect, useCallback } from "react";
import { appointmentsApi } from "../services/appointmentsApi";
import { useToast } from "../../../contexts/ToastContext";
import { useAuth } from "../../../contexts/AuthContext";

export function useAppointments(options = {}) {
  const { showSuccess, showError } = useToast();
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const role =
    options.role || (user?.role === "employee" ? "EMPLOYEE" : "ADMIN");

  const enabled = options.enabled !== false;

  const refetch = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    try {
      const response =
        role === "EMPLOYEE"
          ? await appointmentsApi.getMyAppointments()
          : await appointmentsApi.getAll();
      setData(response);
      setError(null);
    } catch (err) {
      setError(err.message);
      showError("Error al cargar las citas");
    } finally {
      setIsLoading(false);
    }
  }, [role, enabled, showError]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const run = async (call, okMsg, errMsg) => {
    try {
      await call();
      showSuccess(okMsg);
      await refetch();
    } catch (err) {
      showError(err.message || errMsg);
      throw err;
    }
  };

  const confirmAppointment = (id) =>
    run(() => appointmentsApi.confirm(id), "Cita confirmada", "Error al confirmar la cita");

  const startAppointment = (id) =>
    run(() => appointmentsApi.startProgress(id), "Cita en proceso", "Error al iniciar la cita");

  // Finaliza y cobra. Si la cita aún no está IN_PROCESS se avanzan los pasos intermedios automáticamente.
  const completeAppointment = async (id, paymentType) => {
    const current = data.find((appointment) => appointment.id === id);
    try {
      await appointmentsApi.finish(id, current?.status ?? "IN_PROCESS", paymentType);
      showSuccess("Cita finalizada y cobrada");
    } catch (err) {
      showError(err.message || "Error al finalizar la cita");
      throw err;
    } finally {
      await refetch(); // refleja el estado real aunque un paso intermedio haya fallado
    }
  };

  const cancelAppointment = (id) =>
    run(() => appointmentsApi.cancel(id), "Cita cancelada", "Error al cancelar la cita");

  // Despacha por tipo de acción (confirm | start | complete | cancel).
  const runAction = (type, id, paymentType) => {
    if (type === "confirm") return confirmAppointment(id);
    if (type === "start") return startAppointment(id);
    if (type === "complete") return completeAppointment(id, paymentType);
    return cancelAppointment(id);
  };

  return {
    data,
    isLoading,
    error,
    refetch,
    confirmAppointment,
    startAppointment,
    completeAppointment,
    cancelAppointment,
    runAction,
  };
}
