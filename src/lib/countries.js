/**
 * Lista de países soportados por la plataforma.
 *
 * - `code`: ISO 3166-1 alpha-2 (ej. "CO", "VE"). Es el valor que viaja al
 *   backend y el que usa `getPricing(country)` para encontrar el bloque
 *   de precios.
 * - `label`: nombre en español, el que ve el usuario.
 *
 * Para agregar un país nuevo:
 *   1. Añadirlo aquí.
 *   2. Si tiene precios en su moneda local, agregar su bloque en
 *      `lib/pricing.js` (`PRICING_BY_REGION`). Si no, cae al `_DEFAULT` (USD).
 */

export const COUNTRIES = [
  { code: "CO", label: "Colombia" },
  { code: "VE", label: "Venezuela" },
  { code: "PE", label: "Perú" },
  { code: "CL", label: "Chile" },
  { code: "AR", label: "Argentina" },
  { code: "MX", label: "México" },
  { code: "EC", label: "Ecuador" },
  { code: "ES", label: "España" },
];

/**
 * Código especial para "Otro país" en los <select>.
 * Si el usuario elige esto, `getPricing` cae a `_DEFAULT` (USD).
 */
export const OTHER_COUNTRY = "_DEFAULT";

export const COUNTRY_BY_CODE = Object.fromEntries(
  COUNTRIES.map((c) => [c.code, c]),
);

/**
 * Mapa nombre → código, para escenarios donde el país llegue como nombre
 * (ej. datos viejos guardados en backend como "Colombia" en vez de "CO").
 * Se usa en `getPricing` para hacer fallback.
 */
export const COUNTRY_BY_NAME = Object.fromEntries(
  COUNTRIES.map((c) => [c.label.toUpperCase(), c.code]),
);

export function getCountryLabel(code) {
  if (!code) return "—";
  if (code === OTHER_COUNTRY) return "Otro país";
  return COUNTRY_BY_CODE[code]?.label || code;
}
