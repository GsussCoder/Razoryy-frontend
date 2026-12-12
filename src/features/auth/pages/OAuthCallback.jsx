import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../services/authApi";
import { useAuth } from "../../../contexts/AuthContext";
import GoogleIcon from "../components/GoogleIcon";

export default function OAuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    (async () => {
      try {
        const user = await authApi.me();
        if (!user.isActive) {
          navigate("/login?error=inactive", { replace: true });
          return;
        }
        login(user);
        navigate("/dashboard", { replace: true });
      } catch {
        navigate("/login?error=google_failed", { replace: true });
      }
    })();
  }, [login, navigate]);

  return (
    <main className="relative min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden">
      {/* Glow ambiental */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 rounded-full bg-indigo-600/10 blur-3xl"
      />

      {/* Card */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        {/* Logo de Google con pulso */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl bg-indigo-500/20 blur-xl animate-pulse"
          />
          <div className="relative w-16 h-16 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm flex items-center justify-center">
            <GoogleIcon size={32} />
          </div>
        </div>

        {/* Spinner + texto */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400" />
            </span>
            <p className="text-sm font-medium text-slate-300">
              Iniciando sesión con Google
            </p>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400" />
            </span>
          </div>
          <p className="text-xs text-slate-500">Esto tomará solo un momento…</p>
        </div>

        {/* Barra de progreso animada */}
        <div className="w-48 h-1 rounded-full bg-white/5 overflow-hidden">
          <div className="h-full w-1/3 rounded-full bg-linear-to-r from-indigo-500 to-indigo-300 animate-[progress_1.5s_ease-in-out_infinite]" />
        </div>
      </div>

      {/* Keyframe para la barra */}
      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(280%); }
        }
      `}</style>
    </main>
  );
}
