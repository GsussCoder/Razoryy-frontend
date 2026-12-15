import { useState } from "react";
import { Lock, Loader2, AlertCircle } from "lucide-react";
import { useChangePassword } from "../hooks/useChangePassword";
import { useBranding } from "../../../contexts/BrandingContext";

export function ChangePasswordForm() {
  const { changePassword, loading, error, setError } = useChangePassword();
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      await changePassword(password);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Error al cambiar la contraseña");
    }
  };

  const inputClass = "w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 transition focus:outline-none";
  const focusProps = {
    onFocus: (e) => {
      e.target.style.borderColor = primaryColor;
      e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
    },
    onBlur: (e) => {
      e.target.style.borderColor = "";
      e.target.style.boxShadow = "none";
    },
  };

  return (
    <div id="change-password-form" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
        <Lock className="h-5 w-5 text-slate-400" />
        Cambiar contraseña
      </h3>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
            Nueva contraseña
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            required
            minLength={6}
            {...focusProps}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
            Confirmar contraseña
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
            required
            minLength={6}
            {...focusProps}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{ backgroundColor: primaryColor }}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          {loading ? "Guardando..." : "Cambiar contraseña"}
        </button>
      </form>
    </div>
  );
}