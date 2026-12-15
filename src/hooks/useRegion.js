import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { OTHER_COUNTRY } from "../lib/countries";

const STORAGE_KEY = "razoryy:region";
const FALLBACK = OTHER_COUNTRY; // "_DEFAULT" → USD

/**
 * Devuelve la región del usuario (país ISO).
 *
 * Prioridad:
 *  1. `user.country` (si el backend ya lo devuelve en el login — hoy NO).
 *  2. Valor guardado en `localStorage` (elección manual previa).
 *  3. Detección por IP (`ipapi.co`, gratis, sin token, hasta 1000 req/día).
 *  4. `navigator.language` (ej. "es-CO" → "CO").
 *  5. `_DEFAULT` (USD).
 *
 * Devuelve:
 *   - `country`: código ISO (o `_DEFAULT`).
 *   - `source`: "user" | "storage" | "ip" | "language" | "fallback".
 *   - `isLoading`: true mientras detecta.
 *   - `setCountry(code)`: override manual, se persiste en localStorage.
 */
export function useRegion() {
  const { user } = useAuth();

  // Si el backend algún día expone `user.country`, esta línea ya lo usa.
  const userCountry = user?.country || null;

  const [country, setCountryState] = useState(() => {
    if (typeof window === "undefined") return FALLBACK;
    return userCountry || localStorage.getItem(STORAGE_KEY) || null;
  });
  const [source, setSource] = useState("pending");
  const [isLoading, setIsLoading] = useState(true);

  // Si llega `user.country` (porque el usuario se logueó), lo priorizamos.
  useEffect(() => {
    if (userCountry && userCountry !== country) {
      setCountryState(userCountry);
      setSource("user");
      setIsLoading(false);
    }
  }, [userCountry, country]);

  // Si no hay valor, detectar por IP → idioma → fallback.
  useEffect(() => {
    if (country) {
      if (source === "pending") setSource("storage");
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const detect = async () => {
      // 3) IP
      try {
        const res = await fetch("https://ipapi.co/json/", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("ipapi failed");
        const data = await res.json();
        if (cancelled) return;
        if (data?.country_code) {
          setCountryState(data.country_code);
          setSource("ip");
          setIsLoading(false);
          return;
        }
      } catch {
        // fallback
      }

      if (cancelled) return;

      // 4) navigator.language
      const lang = navigator.language || "en-US";
      const parts = lang.split("-");
      const detected = parts[1] ? parts[1].toUpperCase() : FALLBACK;
      setCountryState(detected);
      setSource("language");
      setIsLoading(false);
    };

    detect();
    return () => {
      cancelled = true;
    };
  }, [country, source]);

  const setCountry = useCallback((next) => {
    if (!next) return;
    setCountryState(next);
    setSource("manual");
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // localStorage puede fallar en modo incógnito estricto
    }
  }, []);

  return { country, source, isLoading, setCountry };
}
