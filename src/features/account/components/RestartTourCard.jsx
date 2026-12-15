import { HelpCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { TourManager } from "../../../tours/TourManager";
import { TourStorage } from "../../../tours/storage";

export function RestartTourCard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isMobile = useBreakpoint();

  // Varios pasos del tour (stats, accesos rápidos) solo existen en /dashboard,
  // así que navegamos ahí, reseteamos el estado "completado" y disparamos de
  // nuevo la cadena sidebar -> dashboard.
  const handleRestartTour = () => {
    TourStorage.resetAll();
    navigate("/dashboard");
    setTimeout(() => {
      TourManager.startChain(["sidebar", "dashboard"], {
        role: user.role,
        isMobile,
      });
    }, 300);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <h3 className="mb-2 flex items-center gap-2 text-base font-semibold text-white">
        <HelpCircle className="h-5 w-5 text-slate-400" />
        ¿Necesitas un repaso?
      </h3>
      <p className="mb-4 text-xs text-slate-400">
        Puedes volver a ver el recorrido guiado del panel cuando quieras.
      </p>
      <button
        id="restart-tour-button"
        type="button"
        onClick={handleRestartTour}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
      >
        <HelpCircle className="h-4 w-4" />
        Ver tutorial de nuevo
      </button>
    </div>
  );
}