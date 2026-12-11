import { useCallback, useEffect, useRef, useState } from "react";
import {
  businessHoursApi,
  normalizeTime,
  timeToMinutes,
} from "../services/businessHoursApi"; // Ajusta la ruta si el archivo está en services/

export const WEEK_DAYS = [
  { key: "MONDAY", label: "Lunes", shortLabel: "Lun" },
  { key: "TUESDAY", label: "Martes", shortLabel: "Mar" },
  { key: "WEDNESDAY", label: "Miércoles", shortLabel: "Mié" },
  { key: "THURSDAY", label: "Jueves", shortLabel: "Jue" },
  { key: "FRIDAY", label: "Viernes", shortLabel: "Vie" },
  { key: "SATURDAY", label: "Sábado", shortLabel: "Sáb" },
  { key: "SUNDAY", label: "Domingo", shortLabel: "Dom" },
];

const DEFAULT_OPEN_TIME = "08:00";
const DEFAULT_CLOSE_TIME = "18:00";

function buildInitialRows(apiItems = []) {
  const byDay = new Map(apiItems.map((item) => [item.dayOfWeek, item]));

  return WEEK_DAYS.map(({ key, label, shortLabel }) => {
    const found = byDay.get(key);
    const openTime = normalizeTime(found?.openTime);
    const closeTime = normalizeTime(found?.closeTime);

    return {
      dayOfWeek: key,
      label,
      shortLabel,
      id: found?.id ?? null,
      isActive: Boolean(found?.isActive),
      savedOpenTime: openTime,
      savedCloseTime: closeTime,
      openTime,
      closeTime,
      isConfiguring: false,
    };
  });
}

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

export function useBusinessHours() {
  const [days, setDays] = useState(() => buildInitialRows());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busyByDay, setBusyByDay] = useState({});
  const [errorByDay, setErrorByDay] = useState({});
  const [successByDay, setSuccessByDay] = useState({});

  const inFlightRef = useRef(new Set());
  const timersRef = useRef({});

  const clearRowFeedback = useCallback((dayOfWeek) => {
    if (timersRef.current[dayOfWeek]) {
      clearTimeout(timersRef.current[dayOfWeek]);
      delete timersRef.current[dayOfWeek];
    }
    setErrorByDay((prev) => {
      if (!prev[dayOfWeek]) return prev;
      const next = { ...prev };
      delete next[dayOfWeek];
      return next;
    });
    setSuccessByDay((prev) => {
      if (!prev[dayOfWeek]) return prev;
      const next = { ...prev };
      delete next[dayOfWeek];
      return next;
    });
  }, []);

  const showRowSuccess = useCallback((dayOfWeek, message) => {
    if (timersRef.current[dayOfWeek]) {
      clearTimeout(timersRef.current[dayOfWeek]);
    }
    setSuccessByDay((prev) => ({ ...prev, [dayOfWeek]: message }));
    timersRef.current[dayOfWeek] = setTimeout(() => {
      setSuccessByDay((prev) => {
        const next = { ...prev };
        delete next[dayOfWeek];
        return next;
      });
      delete timersRef.current[dayOfWeek];
    }, 3500);
  }, []);

  const setDayBusy = useCallback((dayOfWeek, action) => {
    setBusyByDay((prev) => {
      if (!action) {
        const next = { ...prev };
        delete next[dayOfWeek];
        return next;
      }
      return { ...prev, [dayOfWeek]: action };
    });
  }, []);

  const fetchHours = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await businessHoursApi.getBusinessHours();
      setDays(buildInitialRows(data));
      setErrorByDay({});
      setSuccessByDay({});
    } catch (err) {
      setLoadError(
        extractErrorMessage(
          err,
          "No se pudieron cargar los horarios de atención.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHours();
    return () => {
      Object.values(timersRef.current).forEach(clearTimeout);
    };
  }, [fetchHours]);

  const handleTimeChange = useCallback(
    (dayOfWeek, field, value) => {
      clearRowFeedback(dayOfWeek);
      setDays((prev) =>
        prev.map((day) =>
          day.dayOfWeek === dayOfWeek ? { ...day, [field]: value } : day,
        ),
      );
    },
    [clearRowFeedback],
  );

  const handleDiscard = useCallback(
    (dayOfWeek) => {
      clearRowFeedback(dayOfWeek);
      setDays((prev) =>
        prev.map((day) =>
          day.dayOfWeek === dayOfWeek
            ? {
                ...day,
                openTime: day.savedOpenTime,
                closeTime: day.savedCloseTime,
                isConfiguring: false,
              }
            : day,
        ),
      );
    },
    [clearRowFeedback],
  );

  const handleToggleDay = useCallback(
    async (dayOfWeek) => {
      if (inFlightRef.current.has(dayOfWeek)) return;

      const current = days.find((d) => d.dayOfWeek === dayOfWeek);
      if (!current) return;

      clearRowFeedback(dayOfWeek);

      if (!current.id) {
        setDays((prev) =>
          prev.map((day) => {
            if (day.dayOfWeek !== dayOfWeek) return day;
            const nextConfiguring = !day.isConfiguring;

            if (!nextConfiguring) {
              return {
                ...day,
                isConfiguring: false,
                openTime: "",
                closeTime: "",
              };
            }

            return {
              ...day,
              isConfiguring: true,
              openTime: day.openTime || DEFAULT_OPEN_TIME,
              closeTime: day.closeTime || DEFAULT_CLOSE_TIME,
            };
          }),
        );
        return;
      }

      const previousActive = current.isActive;
      inFlightRef.current.add(dayOfWeek);
      setDayBusy(dayOfWeek, "toggling");

      setDays((prev) =>
        prev.map((day) =>
          day.dayOfWeek === dayOfWeek
            ? { ...day, isActive: !previousActive }
            : day,
        ),
      );

      try {
        await businessHoursApi.toggleBusinessHourActive(current.id);
        showRowSuccess(
          dayOfWeek,
          !previousActive ? "Día activado" : "Día desactivado",
        );
      } catch (err) {
        setDays((prev) =>
          prev.map((day) =>
            day.dayOfWeek === dayOfWeek
              ? { ...day, isActive: previousActive }
              : day,
          ),
        );
        setErrorByDay((prev) => ({
          ...prev,
          [dayOfWeek]: extractErrorMessage(
            err,
            "No se pudo cambiar el estado del día. Intenta nuevamente.",
          ),
        }));
      } finally {
        inFlightRef.current.delete(dayOfWeek);
        setDayBusy(dayOfWeek, null);
      }
    },
    [days, clearRowFeedback, setDayBusy, showRowSuccess],
  );

  const handleSaveDay = useCallback(
    async (dayOfWeek) => {
      if (inFlightRef.current.has(dayOfWeek)) return;

      const current = days.find((d) => d.dayOfWeek === dayOfWeek);
      if (!current) return;

      clearRowFeedback(dayOfWeek);

      const openTime = normalizeTime(current.openTime);
      const closeTime = normalizeTime(current.closeTime);
      const isActive = current.isActive;

      if (!openTime || !closeTime) {
        setErrorByDay((prev) => ({
          ...prev,
          [dayOfWeek]:
            "Debes ingresar tanto la hora de apertura como la hora de cierre.",
        }));
        return;
      }

      const openMinutes = timeToMinutes(openTime);
      const closeMinutes = timeToMinutes(closeTime);

      if (closeMinutes <= openMinutes) {
        setErrorByDay((prev) => ({
          ...prev,
          [dayOfWeek]:
            "La hora de cierre debe ser estrictamente posterior a la hora de apertura.",
        }));
        return;
      }

      inFlightRef.current.add(dayOfWeek);
      setDayBusy(dayOfWeek, "saving");

      try {
        const isCreating = !current.id;
        const saved = isCreating
          ? await businessHoursApi.createBusinessHour({
              dayOfWeek,
              openTime,
              closeTime,
            })
          : await businessHoursApi.updateBusinessHour({
              dayOfWeek,
              openTime,
              closeTime,
              isActive
            });

        const savedOpen = normalizeTime(saved.openTime) || openTime;
        const savedClose = normalizeTime(saved.closeTime) || closeTime;

        setDays((prev) =>
          prev.map((day) =>
            day.dayOfWeek === dayOfWeek
              ? {
                  ...day,
                  id: saved.id ?? day.id,
                  isActive:
                    typeof saved.isActive === "boolean"
                      ? saved.isActive
                      : isCreating
                        ? true
                        : day.isActive,
                  openTime: savedOpen,
                  closeTime: savedClose,
                  savedOpenTime: savedOpen,
                  savedCloseTime: savedClose,
                  isConfiguring: false,
                }
              : day,
          ),
        );

        showRowSuccess(
          dayOfWeek,
          isCreating ? "Horario configurado y activado" : "Horario actualizado",
        );
      } catch (err) {
        setErrorByDay((prev) => ({
          ...prev,
          [dayOfWeek]: extractErrorMessage(
            err,
            "No se pudo guardar el horario. Intenta nuevamente.",
          ),
        }));
      } finally {
        inFlightRef.current.delete(dayOfWeek);
        setDayBusy(dayOfWeek, null);
      }
    },
    [days, clearRowFeedback, setDayBusy, showRowSuccess],
  );

  return {
    days,
    loading,
    loadError,
    busyByDay,
    errorByDay,
    successByDay,
    refetch: fetchHours,
    handleTimeChange,
    handleToggleDay,
    handleSaveDay,
    handleDiscard,
  };
}