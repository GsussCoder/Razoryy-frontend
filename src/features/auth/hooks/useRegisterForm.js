import { useCallback, useState } from "react";
import { validateStep1, validateStep2 } from "../utils/validation";

const INITIAL_STATE = {
  businessName: "",
  membership: "PRO",
  locationData: { country: "", state: "", city: "", address: "" },
  name: "",
  lastname: "",
  number: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function useRegisterForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Pre-llena varios campos a la vez (p. ej. nombre/apellido que vienen de Google).
  const patchFormData = useCallback((partial) => {
    setFormData((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleLocationChange = ({ name, value }) => {
    setFormData((prev) => ({
      ...prev,
      locationData: { ...prev.locationData, [name]: value },
    }));
  };

  const handleDetectLocation = async (detect) => {
    try {
      const location = await detect();
      setFormData((prev) => ({
        ...prev,
        locationData: { ...prev.locationData, ...location },
      }));
    } catch {}
  };

  const handleNext = (showError) => {
    const error = validateStep1(formData);
    if (error) {
      showError(error);
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => setStep(1);

  const validateCurrent = () => {
    return step === 1 ? validateStep1(formData) : validateStep2(formData);
  };

  return {
    step,
    setStep,
    formData,
    handleChange,
    patchFormData,
    handleLocationChange,
    handleDetectLocation,
    handleNext,
    handleBack,
    validateCurrent,
    setSubmitting,
    submitting,
  };
}
