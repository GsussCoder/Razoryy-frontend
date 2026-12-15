import { useEffect } from "react";
import { Loader2, MapPin } from "lucide-react";
import { COUNTRIES, OTHER_COUNTRY } from "../../../lib/countries";

/**
 * Input de ubicación del negocio.
 * - País: `<select>` con códigos ISO ("CO", "VE", ...) como value.
 *   El backend recibe `locationData.country = "CO"` (código ISO, no nombre).
 * - Estado: texto libre.
 * - Botón "Detectar automáticamente": usa geolocalización + reverse-geocode
 *   para pre-llenar país y estado.
 *
 * Props:
 *   - locationData: { country, state, city, address }
 *   - onChange({ name, value }): handler del formulario
 *   - onDetect(): inicia la detección (viene de useDetectLocation)
 *   - detecting / locationError: estado de la detección
 *   - suggestedCountry: código ISO opcional (de useRegion) para pre-cargar
 *     si el usuario no ha elegido nada. Ej: si el usuario está en Colombia,
 *     sugiere "CO".
 */
export default function LocationInput({
  locationData,
  onChange,
  onDetect,
  detecting,
  locationError,
  suggestedCountry,
}) {
  const inputClass =
    "w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50";

  // Pre-cargar país si viene sugerencia y el usuario no ha elegido nada.
  // No sobreescribe si el usuario ya eligió un país manualmente.
  useEffect(() => {
    if (!locationData.country && suggestedCountry) {
      onChange({ name: "country", value: suggestedCountry });
    }
  }, [suggestedCountry, locationData.country, onChange]);

  const handleField = (e) => {
    const { name, value } = e.target;
    onChange({ name, value });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-sm font-medium text-slate-300">
          Ubicación del negocio
        </p>
        <button
          type="button"
          onClick={onDetect}
          disabled={detecting}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {detecting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Detectando...
            </>
          ) : (
            <>
              <MapPin className="w-3.5 h-3.5" /> Detectar automáticamente
            </>
          )}
        </button>
      </div>

      {locationError && (
        <p className="text-xs text-rose-400 mb-2">{locationError}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="country"
            className="block text-xs text-slate-400 mb-1"
          >
            País *
          </label>
          <select
            id="country"
            name="country"
            value={locationData.country || ""}
            onChange={handleField}
            className={`${inputClass} cursor-pointer`}
          >
            <option disabled value="">
              -- Seleccionar país --
            </option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
            <option value={OTHER_COUNTRY}>Otro país</option>
          </select>
        </div>
        <div>
          <label htmlFor="state" className="block text-xs text-slate-400 mb-1">
            Departamento / Estado *
          </label>
          <input
            id="state"
            type="text"
            name="state"
            value={locationData.state}
            onChange={handleField}
            placeholder="Ej. Antioquia, Lima, Santiago"
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}
