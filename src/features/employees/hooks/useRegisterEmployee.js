import { useState } from "react";
import { usersApi } from "../services/usersApi";
import { useToast } from "../../../contexts/ToastContext";

export function useRegisterEmployee() {
  const { showSuccess, showError } = useToast();
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState(null);

  const register = async ({
    name,
    lastname = "",
    number,
    email,
    password,
    payoutRate,
    branchId,
  }) => {
    setRegistering(true);
    setRegisterError(null);
    try {
      const created = await usersApi.createBarber({
        name,
        lastname,
        phoneNumber: number,
        email,
        password,
        payoutRate,
        branchId,
      });
      showSuccess("Empleado registrado correctamente.");
      return created;
    } catch (err) {
      setRegisterError(err.message);
      showError(err.message || "No se pudo registrar el empleado.");
      throw err;
    } finally {
      setRegistering(false);
    }
  };
  return { register, registering, registerError };
}
