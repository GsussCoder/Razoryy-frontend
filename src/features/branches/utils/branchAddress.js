const ADDRESS_LABELS = {
  street: "Dirección",
  address: "Dirección",
  neighborhood: "Barrio",
  city: "Ciudad",
  municipality: "Municipio",
  state: "Estado",
  department: "Departamento",
  country: "País",
  postalCode: "Código postal",
};

export function getBranchAddressLines(address) {
  if (!address) return [];

  let value = address;

  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return value.trim() ? [value.trim()] : [];
    }
  }

  if (typeof value !== "object" || Array.isArray(value)) {
    return [String(value)];
  }

  const formatted = value.formattedAddress || value.fullAddress;

  if (formatted) return [String(formatted)];

  return Object.entries(value)
    .filter(
      ([, item]) => item !== null && item !== undefined && String(item).trim(),
    )
    .map(([key, item]) => `${ADDRESS_LABELS[key] || key}: ${item}`)
    .slice(0, 3);
}
