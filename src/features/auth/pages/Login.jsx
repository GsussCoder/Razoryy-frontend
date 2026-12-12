import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
import { useLogin } from "../hooks/useLogin";
import GoogleAuthButton from "../components/GoogleAuthButton";
import RazoryyLogo from "../../../assets/logo.svg";

const OAUTH_ERRORS = {
  google_failed: "No se pudo iniciar sesión con Google. Inténtalo de nuevo.",
  google_email: "Tu cuenta de Google no tiene un correo verificado.",
  google_expired: "La sesión de Google expiró. Vuelve a continuar con Google.",
  inactive: "Tu cuenta está desactivada. Contacta al administrador.",
};

export default function Login() {
  const { doLogin, isLoading, error } = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const oauthError = OAUTH_ERRORS[searchParams.get("error")] || "";
  const displayError = error || oauthError;

  const handleLogin = async (e) => {
    e.preventDefault();
    const ok = await doLogin(email, password);

    if (ok) navigate("/dashboard");
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center bg-slate-950 p-4 overflow-hidden">
      {/* Brillo ambiental de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 rounded-full bg-indigo-600/15 blur-3xl"
      />

      <div className="relative w-full max-w-md z-10">
        {/* Volver al inicio */}
        <div className="mb-6 flex justify-center">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al inicio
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

        {/* Tarjeta de Login */}
        <div className="rounded-2xl p-6 sm:p-8 bg-slate-900/70 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/40">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Iniciar sesión
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Ingresa tus credenciales para acceder a tu panel.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Correo electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
                  placeholder="ejemplo@gmail.com"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {displayError && (
              <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-xl">
                <p className="text-xs sm:text-sm text-red-400 text-center">
                  {displayError}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Iniciando sesión...
                </>
              ) : (
                "Ingresar al sistema"
              )}
            </button>
          </form>

          <div className="mt-6">
            <GoogleAuthButton label="Iniciar sesión con Google" />
          </div>

          <p className="mt-6 text-center text-sm text-slate-400">
            ¿Aún no tienes cuenta?{" "}
            <a
              href="/register"
              className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Prueba 15 días gratis
            </a>
          </p>
        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          © 2026 Razoryy. Todos los derechos reservados.
        </p>
      </div>
    </main>
  );
}
