import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  MapPin,
} from "lucide-react";
import { useToast } from "../../../contexts/ToastContext";
import { useDetectLocation } from "../../../hooks/useDetectLocation";
import RazoryyLogo from "../../../assets/logo.svg";
import { useRegister } from "../../../hooks/useRegister";

const MEMBERSHIP_PLANS = [
  {
    value: "PRO",
    label: "Pro (Prueba gratis de 15 días)",
    price: "40.000",
    description:
      "Plan independiente, hasta 2 barberos, 1 sucursal y más operaciones.",
  },
  {
    value: "BUSINESS",
    label: "Business (Prueba gratis de 15 días)",
    price: "80.000",
    description:
      "Plan avanzado, hasta 8 barberos, 2 sucursales y más operaciones.",
  },
];

const INITIAL_STATE = {
  // Paso 1
  barberName: "",
  membership: "PRO",
  locationData: {
    country: "",
    state: "",
    city: "",
    address: "",
  },
  // Paso 2
  name: "",
  lastname: "",
  number: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function Register() {
  const navigate = useNavigate();
  const { showError, showSuccess } = useToast();
  const { register, isLoading } = useRegister();
  const { detect, detecting, locationError } = useDetectLocation();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);

  const isBusy = submitting || isLoading;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      locationData: { ...prev.locationData, [name]: value },
    }));
  };

  const handleDetectLocation = async () => {
    try {
      const location = await detect();
      setFormData((prev) => ({
        ...prev,
        locationData: {
          ...prev.locationData,
          country: location.country,
          state: location.state,
          city: location.city,
        },
      }));
    } catch {
      // locationError ya está seteado en el hook
    }
  };

  const validateStep1 = () => {
    const { barberName, locationData } = formData;
    if (!barberName.trim()) return "El nombre de tu negocio es obligatorio.";
    if (!locationData.country.trim()) return "El país es obligatorio.";
    if (!locationData.state.trim())
      return "El departamento/estado es obligatorio.";
    return null;
  };

  const validateStep2 = () => {
    const { name, lastname, number, email, password, confirmPassword } =
      formData;
    if (!name.trim()) return "El nombre es obligatorio.";
    if (!lastname.trim()) return "Los apellidos son obligatorios.";
    if (!number.trim()) return "El teléfono es obligatorio.";
    if (!email.trim()) return "El correo es obligatorio.";
    if (password.length < 6)
      return "La contraseña debe tener al menos 6 caracteres.";
    if (password !== confirmPassword) return "Las contraseñas no coinciden.";
    return null;
  };

  const handleNext = () => {
    const error = validateStep1();
    if (error) {
      showError(error);
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = validateStep2();
    if (error) {
      showError(error);
      return;
    }

    setSubmitting(true);
    try {
      const { confirmPassword, ...payload } = formData;
      await register({
        businessName: payload.barberName,
        planName: payload.membership,
        locationData: payload.locationData,
        ownerName: payload.name,
        ownerLastname: payload.lastname,
        phoneNumber: payload.number,
        email: payload.email,
        password: payload.password,
      });
      showSuccess("¡Negocio registrado! Ya puedes iniciar sesión.");
      navigate("/login");
    } catch (err) {
      showError(
        err.message || "No se pudo completar el registro. Inténtalo de nuevo.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50";
  const labelClass = "block text-sm font-medium text-slate-300 mb-1.5";

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center bg-slate-950 px-4 py-10 overflow-hidden">
      {/* Brillo ambiental de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-140 h-140 rounded-full bg-indigo-600/15 blur-3xl"
      />

      <div className="relative w-full max-w-lg z-10">
        {/* Navegación superior */}
        <div className="mb-6 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al inicio
          </a>
          <a
            href="/login"
            className="text-xs font-medium text-slate-400 hover:text-indigo-400 transition-colors"
          >
            ¿Ya tienes cuenta? Inicia sesión
          </a>
        </div>

        {/* Logo */}
        <header className="mb-6 flex flex-col items-center">
          <a
            href="/"
            className="flex items-center justify-center gap-2.5 w-fit"
          >
            <div className="w-10 h-10 flex items-center justify-center">
              <img src={RazoryyLogo} alt="Razoryy" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Razor<span className="text-indigo-400">yy</span>
            </span>
          </a>
        </header>

        {/* Tarjeta de Registro */}
        <div className="rounded-2xl p-6 sm:p-8 bg-slate-900/70 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/40">
          {/* Título */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {step === 1
                ? "Registra tu negocio"
                : "Crea tu cuenta de administrador"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              {step === 1
                ? "Cuéntanos sobre tu negocio para comenzar."
                : "Esta será la cuenta principal para gestionar todo."}
            </p>
          </div>

          {/* Barra de progreso */}
          <div className="mb-7">
            <div className="flex items-center gap-2 mb-2">
              {[1, 2].map((s) => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
                      s < step
                        ? "bg-indigo-600 text-white"
                        : s === step
                          ? "bg-indigo-600 text-white ring-4 ring-indigo-500/20"
                          : "bg-slate-800 border border-white/10 text-slate-400"
                    }`}
                  >
                    {s < step ? <CheckCircle className="w-4 h-4" /> : s}
                  </div>
                  {s < 2 && (
                    <div
                      className={`h-0.5 flex-1 rounded-full transition-colors ${
                        s < step ? "bg-indigo-500" : "bg-white/10"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500">Paso {step} de 2</p>
          </div>

          {/* PASO 1 — El negocio */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="barberName" className={labelClass}>
                  Nombre de tu negocio *
                </label>
                <input
                  id="barberName"
                  type="text"
                  name="barberName"
                  value={formData.barberName}
                  onChange={handleChange}
                  placeholder="Ej. La Paternal Barber Club"
                  className={inputClass}
                  required
                />
              </div>

              {/* Plan */}
              <div>
                <label className={labelClass}>Plan de membresía *</label>
                <div className="space-y-2.5">
                  {MEMBERSHIP_PLANS.map((plan) => {
                    const isSelected = formData.membership === plan.value;
                    return (
                      <label
                        key={plan.value}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30"
                            : "border-white/10 bg-slate-950/60 hover:border-white/20"
                        }`}
                      >
                        <input
                          type="radio"
                          name="membership"
                          value={plan.value}
                          checked={isSelected}
                          onChange={handleChange}
                          className="mt-1 accent-indigo-500"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">
                              {plan.label}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {plan.description}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-white shrink-0">
                          ${plan.price}
                          <span className="text-slate-400 font-normal text-xs">
                            /mes
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Ubicación */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm font-medium text-slate-300">
                    Ubicación del negocio
                  </p>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detecting}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {detecting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Detectando...
                      </>
                    ) : (
                      <>
                        <MapPin className="w-3.5 h-3.5" />
                        Detectar automáticamente
                      </>
                    )}
                  </button>
                </div>

                {locationError && (
                  <p className="text-xs text-red-400 mb-2">{locationError}</p>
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
                      value={formData.locationData.country || ""}
                      onChange={handleLocationChange}
                      className={inputClass}
                    >
                      <option disabled value="">
                        -- Seleccionar país --
                      </option>
                      <option value="Colombia">Colombia</option>
                      <option value="Venezuela">Venezuela</option>
                      <option value="Peru">Perú</option>
                      <option value="Chile">Chile</option>
                      <option value="Argentina">Argentina</option>
                      <option value="Mexico">México</option>
                      <option value="Espana">España</option>
                      <option value="Ecuador">Ecuador</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="state"
                      className="block text-xs text-slate-400 mb-1"
                    >
                      Departamento / Estado *
                    </label>
                    <input
                      id="state"
                      type="text"
                      name="state"
                      value={formData.locationData.state}
                      onChange={handleLocationChange}
                      placeholder="Ej. Antioquia, Lima, Santiago"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                Continuar
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* PASO 2 — La cuenta */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Nombre *
                  </label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Carlos"
                    className={inputClass}
                    required
                    disabled={isBusy}
                  />
                </div>
                <div>
                  <label htmlFor="lastname" className={labelClass}>
                    Apellidos *
                  </label>
                  <input
                    id="lastname"
                    type="text"
                    name="lastname"
                    value={formData.lastname}
                    onChange={handleChange}
                    placeholder="Mendoza"
                    className={inputClass}
                    required
                    disabled={isBusy}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="number" className={labelClass}>
                  Teléfono / WhatsApp *
                </label>
                <input
                  id="number"
                  type="tel"
                  name="number"
                  value={formData.number}
                  onChange={handleChange}
                  placeholder="+57 301 234 5678"
                  className={inputClass}
                  required
                  disabled={isBusy}
                />
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  Correo electrónico *
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="carlos@barberia.com"
                  className={inputClass}
                  required
                  disabled={isBusy}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="password" className={labelClass}>
                    Contraseña *
                  </label>
                  <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    minLength={6}
                    className={inputClass}
                    required
                    disabled={isBusy}
                  />
                </div>
                <div>
                  <label htmlFor="confirmPassword" className={labelClass}>
                    Confirmar contraseña *
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    minLength={6}
                    className={inputClass}
                    required
                    disabled={isBusy}
                  />
                </div>
              </div>

              <p className="text-xs text-slate-500">
                Al registrarte aceptas nuestros{" "}
                <a
                  href="/terms"
                  target="_blank"
                  className="text-indigo-400 hover:text-indigo-300 hover:underline transition-colors"
                >
                  Términos y condiciones
                </a>{" "}
                y{" "}
                <a
                  href="/privacy"
                  target="_blank"
                  className="text-indigo-400 hover:text-indigo-300 hover:underline transition-colors"
                >
                  Políticas de privacidad
                </a>
                .
              </p>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={isBusy}
                  className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-800/80 hover:bg-slate-800 border border-white/10 text-slate-200 rounded-xl text-sm font-medium transition-all disabled:opacity-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Atrás
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
                >
                  {isBusy ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Registrando...
                    </>
                  ) : (
                    "Registrar negocio"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          © 2026 Razoryy. Todos los derechos reservados.
        </p>
      </div>
    </main>
  );
}
