/**
 * Configuración de planes y precios.
 * - `PRICING_BY_REGION` mapea país → precios. Por ahora solo Colombia (COP) y LATAM (USD).
 * - `getPricing(country)` acepta código ISO ("CO") o nombre ("Colombia") y devuelve el
 *   bloque de precios o el fallback USD.
 * - Cuando exista backend, este archivo será reemplazado por un fetch a `GET /api/v1/plans?country=XX`.
 */
import { COUNTRY_BY_NAME } from "./countries";

export const PLAN_IDS = ["SOLO", "PRO", "BUSINESS"];

export const PLAN_DEFAULTS = {
  SOLO: {
    id: "SOLO",
    name: "SOLO",
    subtitle: "Para barberías independientes con un solo empleado.",
    includedEmployees: 1, // + el dueño = 2 personas
    includedBranches: 1,
    extras: {
      employee: { max: 0 }, // no permitido
      branch: { max: 0 }, // no permitido
    },
    popular: false,
    badge: null,
    summary: ["Hasta 2 personas", "1 sucursal", "Sin extras"],
  },
  PRO: {
    id: "PRO",
    name: "PRO",
    subtitle: "Para barberías en crecimiento con equipo y sucursales.",
    includedEmployees: 4,
    includedBranches: 1,
    extras: {
      employee: { max: 4 }, // hasta 8 empleados
      branch: { max: 1 }, // hasta 2 sucursales
    },
    popular: true,
    badge: "Plan recomendado",
    summary: ["Hasta 8 empleados", "Hasta 2 sucursales", "Reportes avanzados"],
  },
  BUSINESS: {
    id: "BUSINESS",
    name: "BUSINESS",
    subtitle: "Para cadenas con varias sedes y equipos grandes.",
    includedEmployees: 12,
    includedBranches: 3,
    extras: {
      employee: { max: Infinity },
      branch: { max: Infinity },
    },
    popular: false,
    badge: "Escala total",
    summary: ["Empleados ilimitados", "Sucursales ilimitadas", "Soporte 24/7"],
  },
};

/**
 * Precios por región. Todo en la moneda local (COP, USD) para MVP.
 * En el futuro esto vendrá del backend por país.
 */
export const PRICING_BY_REGION = {
  CO: {
    currency: "COP",
    symbol: "$",
    trialDays: 15,
    plans: {
      SOLO: { basePrice: 20000, extras: { employee: 0, branch: 0 } },
      PRO: { basePrice: 40000, extras: { employee: 5000, branch: 10000 } },
      BUSINESS: { basePrice: 80000, extras: { employee: 5000, branch: 10000 } },
    },
  },
  _DEFAULT: {
    currency: "USD",
    symbol: "$",
    trialDays: 15,
    plans: {
      SOLO: { basePrice: 5, extras: { employee: 0, branch: 0 } },
      PRO: { basePrice: 10, extras: { employee: 1, branch: 2 } },
      BUSINESS: { basePrice: 20, extras: { employee: 1, branch: 2 } },
    },
  },
};

/** Países que usan COP (solo Colombia). Todo lo demás cae a _DEFAULT (USD). */
const COP_COUNTRIES = new Set(["CO"]);

/**
 * Acepta:
 *  - Código ISO: "CO", "co", "Ve"
 *  - Nombre: "Colombia", "Venezuela"
 *  - null / undefined / "_DEFAULT" → fallback USD
 */
export function getPricing(country) {
  if (!country) return PRICING_BY_REGION._DEFAULT;

  const raw = String(country).trim();
  if (!raw) return PRICING_BY_REGION._DEFAULT;

  // 1) Intentar como código ISO directo
  const upper = raw.toUpperCase();
  if (PRICING_BY_REGION[upper]) return PRICING_BY_REGION[upper];

  // 2) Intentar como nombre → código (ej. "Colombia" → "CO")
  const code = COUNTRY_BY_NAME[upper];
  if (code && PRICING_BY_REGION[code]) return PRICING_BY_REGION[code];

  // 3) Fallback
  return PRICING_BY_REGION._DEFAULT;
}

/**
 * Devuelve el array de planes combinando la config semántica (PLAN_DEFAULTS)
 * con los precios de la región (getPricing). El orden es el de PLAN_IDS.
 */
export function getPlansForRegion(country) {
  const pricing = getPricing(country);
  return PLAN_IDS.map((id) => ({
    ...PLAN_DEFAULTS[id],
    basePrice: pricing.plans[id].basePrice,
    extrasPrices: pricing.plans[id].extras,
    currency: pricing.currency,
    symbol: pricing.symbol,
  }));
}
