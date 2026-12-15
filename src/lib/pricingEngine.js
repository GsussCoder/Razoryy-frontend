import { PLAN_DEFAULTS, getPricing } from "./pricing";

/**
 * Calcula el precio total de un plan + extras.
 * @param {{ planId: string, extras: { employees?: number, branches?: number }, country?: string }} args
 * @returns {{ basePrice, extrasTotal, total, breakdown: Array<{label, unitPrice, quantity, subtotal}>, errors: string[], currency, symbol }}
 */
export function calculatePlanTotal({ planId, extras = {}, country }) {
  const errors = [];
  const plan = PLAN_DEFAULTS[planId];
  if (!plan) {
    return {
      errors: [`Plan desconocido: ${planId}`],
      total: 0,
      basePrice: 0,
      extrasTotal: 0,
      breakdown: [],
      currency: "COP",
      symbol: "$",
    };
  }

  const pricing = getPricing(country);
  const planPricing = pricing.plans[planId];
  const employees = Math.max(0, Number(extras.employees) || 0);
  const branches = Math.max(0, Number(extras.branches) || 0);

  // Validar topes
  if (employees > plan.extras.employee.max) {
    errors.push(
      plan.extras.employee.max === 0
        ? `El plan ${planId} no permite empleados extra.`
        : `El plan ${planId} permite como máximo ${plan.extras.employee.max} empleados extra.`,
    );
  }
  if (branches > plan.extras.branch.max) {
    errors.push(
      plan.extras.branch.max === 0
        ? `El plan ${planId} no permite sucursales extra.`
        : `El plan ${planId} permite como máximo ${plan.extras.branch.max} sucursales extra.`,
    );
  }

  const employeePrice = planPricing.extras.employee;
  const branchPrice = planPricing.extras.branch;
  const employeeSubtotal = employees * employeePrice;
  const branchSubtotal = branches * branchPrice;
  const extrasTotal = employeeSubtotal + branchSubtotal;

  const breakdown = [];
  if (employees > 0)
    breakdown.push({
      label: "Empleados extra",
      unitPrice: employeePrice,
      quantity: employees,
      subtotal: employeeSubtotal,
    });
  if (branches > 0)
    breakdown.push({
      label: "Sucursales extra",
      unitPrice: branchPrice,
      quantity: branches,
      subtotal: branchSubtotal,
    });

  return {
    basePrice: planPricing.basePrice,
    extrasTotal,
    total: planPricing.basePrice + extrasTotal,
    breakdown,
    errors,
    currency: pricing.currency,
    symbol: pricing.symbol,
  };
}

/**
 * Devuelve los cupos máximos alcanzables de un plan (incluidos + extras).
 * Útil para deshabilitar inputs en un futuro checkout.
 */
export function getPlanCaps(planId) {
  const plan = PLAN_DEFAULTS[planId];
  if (!plan) return null;
  return {
    maxEmployees: plan.includedEmployees + plan.extras.employee.max,
    maxBranches: plan.includedBranches + plan.extras.branch.max,
    includedEmployees: plan.includedEmployees,
    includedBranches: plan.includedBranches,
    maxExtraEmployees: plan.extras.employee.max,
    maxExtraBranches: plan.extras.branch.max,
  };
}

/**
 * Devuelve el label de un extra para la tarjeta del plan.
 * Ej: "Extras: hasta 4 emp. (+$5.000 c/u), 1 suc. (+$10.000)"
 */
export function getExtrasSummary(planId, country) {
  const plan = PLAN_DEFAULTS[planId];
  const pricing = getPricing(country);
  const planPricing = pricing.plans[planId];
  if (!plan) return null;

  if (plan.extras.employee.max === 0 && plan.extras.branch.max === 0) {
    return "Sin extras disponibles — para ampliar, sube de plan";
  }

  const empMax = plan.extras.employee.max;
  const braMax = plan.extras.branch.max;
  const empPrice = planPricing.extras.employee;
  const braPrice = planPricing.extras.branch;

  const parts = [];
  if (empMax > 0) {
    parts.push(
      empMax === Infinity
        ? `emp. ilimitados (+${pricing.symbol}${empPrice}/mes)`
        : `hasta ${empMax} emp. extra (+${pricing.symbol}${empPrice}/mes c/u)`,
    );
  }
  if (braMax > 0) {
    parts.push(
      braMax === Infinity
        ? `suc. ilimitadas (+${pricing.symbol}${braPrice}/mes)`
        : `${braMax} suc. extra (+${pricing.symbol}${braPrice}/mes)`,
    );
  }
  return `Extras: ${parts.join(" · ")}`;
}
