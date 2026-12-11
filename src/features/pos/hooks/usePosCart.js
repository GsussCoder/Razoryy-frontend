import { useCallback, useMemo, useState } from "react";

/**
 * Ticket del POS para servicios sueltos y productos (un solo POST /api/payments con N ítems).
 * Línea: { key, kind: "service" | "product", refId, name, unitPrice, quantity, maxQuantity?, employeeId?, employeeName? }
 * Cada servicio es su propia línea (puede atribuirse a un empleado distinto); los productos se acumulan por id
 * sin pasar del stock disponible.
 */
export function usePosCart() {
  const [lines, setLines] = useState([]);

  const addService = useCallback((service, employee = null) => {
    setLines((prev) => [
      ...prev,
      {
        key: crypto.randomUUID(),
        kind: "service",
        refId: service.id,
        name: service.name,
        unitPrice: Number(service.price) || 0,
        quantity: 1,
        employeeId: employee?.id ?? null,
        employeeName: employee?.name ?? null,
      },
    ]);
  }, []);

  const addProduct = useCallback((product) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.kind === "product" && l.refId === product.id);
      if (existing) {
        return prev.map((l) =>
          l.key === existing.key ? { ...l, quantity: Math.min(l.quantity + 1, product.stock), maxQuantity: product.stock } : l,
        );
      }
      return [
        ...prev,
        {
          key: crypto.randomUUID(),
          kind: "product",
          refId: product.id,
          name: product.name,
          unitPrice: Number(product.price) || 0,
          quantity: 1,
          maxQuantity: product.stock,
        },
      ];
    });
  }, []);

  const changeQuantity = useCallback((key, delta) => {
    setLines((prev) =>
      prev.flatMap((l) => {
        if (l.key !== key) return [l];
        const next = l.quantity + delta;
        if (next <= 0) return [];
        return [{ ...l, quantity: Math.min(next, l.maxQuantity ?? next) }];
      }),
    );
  }, []);

  const removeLine = useCallback((key) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const total = useMemo(() => lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0), [lines]);
  const productQuantities = useMemo(() => {
    const map = {};
    lines.forEach((l) => {
      if (l.kind === "product") map[l.refId] = l.quantity;
    });
    return map;
  }, [lines]);

  /** Ítems para POST /api/payments. employeeId solo se envía si el usuario es ADMIN (el resto se auto-atribuye). */
  const toPaymentItems = useCallback(
    ({ includeEmployee }) =>
      lines.map((l) =>
        l.kind === "service"
          ? { serviceOfferingId: l.refId, employeeId: includeEmployee ? l.employeeId : null, quantity: l.quantity }
          : { productId: l.refId, quantity: l.quantity },
      ),
    [lines],
  );

  return { lines, total, productQuantities, addService, addProduct, changeQuantity, removeLine, clear, toPaymentItems };
}
