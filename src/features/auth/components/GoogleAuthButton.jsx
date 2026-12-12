import { GOOGLE_AUTH_URL } from "../services/authApi";
import GoogleIcon from "./GoogleIcon";

export default function GoogleAuthButton({ label = "Continuar con Google" }) {
  const handleClick = () => {
    window.location.href = GOOGLE_AUTH_URL;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3" aria-hidden="true">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-slate-500">o</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <button
        type="button"
        onClick={handleClick}
        className="w-full py-3 px-4 bg-slate-800/80 hover:bg-slate-800 border border-white/10 text-slate-100 text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <GoogleIcon size={18} />
        {label}
      </button>
    </div>
  );
}
