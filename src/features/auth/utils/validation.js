export function validateStep1({ businessName, locationData }) {
  if (!businessName.trim()) return "El nombre de tu negocio es obligatorio.";
  if (!locationData.country.trim()) return "El país es obligatorio.";
  if (!locationData.state.trim())
    return "El departamento/estado es obligatorio.";
  return null;
}

export function validateStep2({
  name,
  lastname,
  number,
  email,
  password,
  confirmPassword,
}) {
  if (!name.trim()) return "El nombre es obligatorio.";
  if (!lastname.trim()) return "Los apellidos son obligatorios.";
  if (!number.trim()) return "El teléfono es obligatorio.";
  if (!email.trim()) return "El correo es obligatorio.";
  if (password.length < 6)
    return "La contraseña debe tener al menos 6 caracteres.";
  if (password !== confirmPassword) return "Las contraseñas no coinciden.";
  return null;
}

export function validateStep2Google({ name, lastname, number }) {
  if (!name.trim()) return "El nombre es obligatorio.";
  if (!lastname.trim()) return "Los apellidos son obligatorios.";
  if (!number.trim()) return "El teléfono es obligatorio.";
  return null;
}
