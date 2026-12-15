import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle } from "lucide-react";
import { useToast } from "../../../contexts/ToastContext";
import { validateStep2Google } from "../utils/validation";
import { useDetectLocation } from "../hooks/useDetectLocation";
import { useRegisterForm } from "../hooks/useRegisterForm";
import { useRegisterGoogle } from "../hooks/useRegisterGoogle";
import { useGooglePending } from "../hooks/useGooglePending";
import ProgressBar from "../components/ProgressBar";
import MembershipPlanSelector from "../components/MembershipPlanSelector";
import LocationInput from "../components/LocationInput";
import RazoryyLogo from "../../../assets/logo.svg";
import { useRegion } from "../../../hooks/useRegion";

const inputClass =
  "w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50";
const labelClass = "block text-sm font-medium text-slate-300 mb-1.5";

export default function CompleteProfile() {
  const navigate = useNavigate();
  const { showError, showSuccess } = useToast();
  const { detect, detecting, locationError } = useDetectLocation();
  const { country: detectedCountry } = useRegion();
  const {
    step,
    formData,
    submitting,
    setSubmitting,
    handleChange,
    patchFormData,
    handleLocationChange,
    handleDetectLocation,
    handleNext,
    handleBack,
  } = useRegisterForm();
  const { registerGoogle, isLoading } = useRegisterGoogle();
  // El correo y el nombre vienen verificados desde Google (cookie del backend), no de la URL.
  const {
    pending,
    isLoading: loadingPending,
    error: pendingError,
  } = useGooglePending();

  const isBusy = submitting || isLoading;

  // Sin cookie de registro (o vencida) no hay nada que completar: de vuelta al login.
  useEffect(() => {
    if (pendingError) navigate("/login?error=google_expired", { replace: true });
  }, [pendingError, navigate]);

  // Pre-llena nombre y apellido con lo que entregó Google (siguen siendo editables).
  useEffect(() => {
    if (pending) {
      patchFormData({
        name: pending.givenName || "",
        lastname: pending.familyName || "",
      });
    }
  }, [pending, patchFormData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = validateStep2Google(formData);
    if (error) {
      showError(error);
      return;
    }

    setSubmitting(true);
    try {
      await registerGoogle({
        name: formData.name,
        lastname: formData.lastname,
        phoneNumber: formData.number,
        businessName: formData.businessName,
        planName: formData.membership,
        locationData: formData.locationData,
      });
      showSuccess("¡Cuenta creada! Bienvenido a Razoryy.");
      navigate("/dashboard");
    } catch (err) {
      showError(err.message || "No se pudo completar el registro.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPending || !pending) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-950">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
        <p className="text-sm text-slate-400">Verificando tu cuenta de Google...</p>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center bg-slate-950 px-4 py-10 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-140 h-140 rounded-full bg-indigo-600/15 blur-3xl"
      />

      <div className="relative w-full max-w-lg z-10">
        {/* Nav superior */}
        <div className="mb-6 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver al inicio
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

        {/* Tarjeta */}
        <div className="rounded-2xl p-6 sm:p-8 bg-slate-900/70 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/40">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {step === 1 ? "Registra tu negocio" : "Completa tu cuenta"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              {step === 1
                ? "Cuéntanos sobre tu negocio para comenzar."
                : "Último paso: tus datos personales."}
            </p>
          </div>

          <ProgressBar step={step} />

          {/* PASO 1 — Negocio (idéntico al Register) */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="businessName" className={labelClass}>
                  Nombre de tu negocio *
                </label>
                <input
                  id="businessName"
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="Ej. La Paternal Barber Club"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Plan de membresía *</label>
                <MembershipPlanSelector
                  value={formData.membership}
                  onChange={handleChange}
                  country={detectedCountry}
                />
              </div>

              <LocationInput
                locationData={formData.locationData}
                onChange={handleLocationChange}
                onDetect={() => handleDetectLocation(detect)}
                detecting={detecting}
                locationError={locationError}
                suggestedCountry={detectedCountry}
              />

              <button
                type="button"
                onClick={() => handleNext(showError)}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                Continuar <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* PASO 2 — Datos personales (sin password) */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Correo verificado por Google (solo lectura) */}
              <div>
                <label htmlFor="email" className={labelClass}>
                  Correo electrónico
                </label>
                <input
                  id="email"
                  type="email"
                  value={pending.email}
                  readOnly
                  disabled
                  className={`${inputClass} opacity-60`}
                />
              </div>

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

              <p className="text-xs text-slate-500">
                Al continuar aceptas nuestros{" "}
                <a
                  href="/terms"
                  target="_blank"
                  className="text-indigo-400 hover:text-indigo-300 hover:underline transition-colors"
                >
                  Términos
                </a>{" "}
                y{" "}
                <a
                  href="/privacy"
                  target="_blank"
                  className="text-indigo-400 hover:text-indigo-300 hover:underline transition-colors"
                >
                  Privacidad
                </a>
                .
              </p>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isBusy}
                  className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-800/80 hover:bg-slate-800 border border-white/10 text-slate-200 rounded-xl text-sm font-medium transition-all disabled:opacity-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Atrás
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
                >
                  {isBusy ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Activando
                      cuenta...
                    </>
                  ) : (
                    <>
                      Activar mi cuenta <CheckCircle className="w-4 h-4" />
                    </>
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
