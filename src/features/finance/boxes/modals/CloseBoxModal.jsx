import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Loader2,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import Modal from "../../../../shared/components/ui/Modal";
import { formatCurrency, parseMoneyInput } from "../../../../lib/format";
import { useBranding } from "../../../../contexts/BrandingContext";

const EPSILON = 0.005;

function getVarianceView(variance) {
  if (Math.abs(variance) < EPSILON) {
    return {
      icon: Minus,
      text: "Cuadre exacto",
      tone: "text-emerald-400",
      box: "border-emerald-500/20 bg-emerald-500/10",
    };
  }
  if (variance > 0) {
    return {
      icon: TrendingUp,
      text: `Sobrante: ${formatCurrency(variance)}`,
      tone: "text-sky-400",
      box: "border-sky-500/20 bg-sky-500/10",
    };
  }
  return {
    icon: TrendingDown,
    text: `Faltante: ${formatCurrency(Math.abs(variance))}`,
    tone: "text-rose-400",
    box: "border-rose-500/20 bg-rose-500/10",
  };
}

export default function CloseBoxModal({
  isOpen,
  onClose,
  onConfirm,
  stats,
  isSubmitting = false,
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const [counted, setCounted] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setCounted("");
      setStep("form");
      setError("");
    }
  }, [isOpen]);

  const expected = stats?.expectedCash ?? 0;
  const countedNumber = parseMoneyInput(counted);
  const hasValue = Number.isFinite(countedNumber) && countedNumber >= 0;
  const variance = hasValue ? countedNumber - expected : 0;
  const view = hasValue ? getVarianceView(variance) : null;
  const hasDifference = hasValue && Math.abs(variance) >= EPSILON;

  const submit = async () => {
    try {
      await onConfirm(stats.boxId, countedNumber);
      onClose();
    } catch {
      setStep("form");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!stats) return;
    if (!hasValue) {
      setError("Ingresa el efectivo contado (0 o mayor).");
      return;
    }
    if (hasDifference && step === "form") {
      setStep("confirm");
      return;
    }
    submit();
  };

  const summaryRows = [
    {
      label: "Efectivo inicial",
      value: formatCurrency(stats?.openingCash),
      tone: "text-white",
    },
    {
      label: "Cobros en efectivo",
      value: `+ ${formatCurrency(stats?.cashIn)}`,
      tone: "text-emerald-400",
    },
    {
      label: "Gastos en efectivo",
      value: `− ${formatCurrency(stats?.cashOut)}`,
      tone: "text-rose-400",
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title="Cerrar caja"
      subtitle={stats?.branchName ? `Sucursal: ${stats.branchName}` : undefined}
      size="md"
    >
      {!stats ? (
        <p className="py-4 text-sm text-slate-300">
          Esta caja ya no está abierta. Cierra esta ventana para actualizar el
          estado.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
            {summaryRows.map((row) => (
              <div key={row.label} className="flex justify-between text-sm">
                <span className="text-slate-400">{row.label}</span>
                <span className={`font-medium tabular-nums ${row.tone}`}>
                  {row.value}
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t border-slate-800/80 pt-2.5 text-sm">
              <span className="font-semibold text-slate-200">
                Efectivo esperado
              </span>
              <span className="font-bold tabular-nums text-white">
                {formatCurrency(expected)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Transferencias (no entran al cajón)</span>
              <span className="tabular-nums">
                {formatCurrency(stats.transfer)}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="counted-cash"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              Efectivo contado
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                $
              </span>
              <input
                id="counted-cash"
                type="number"
                inputMode="numeric"
                min="0"
                step="any"
                autoFocus
                value={counted}
                onChange={(e) => {
                  setCounted(e.target.value);
                  setStep("form");
                  setError("");
                }}
                disabled={isSubmitting}
                placeholder="0"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-8 pr-4 text-sm text-white placeholder:text-slate-600 transition focus:outline-none disabled:opacity-50"
                onFocus={(e) => {
                  e.target.style.borderColor = primaryColor;
                  e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
            {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
          </div>

          {view && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-3 ${view.box}`}
              role="status"
            >
              <view.icon className={`h-4 w-4 shrink-0 ${view.tone}`} />
              <span className={`text-sm font-medium ${view.tone}`}>
                {view.text}
              </span>
            </div>
          )}

          {step === "confirm" && hasDifference && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                El conteo no coincide con lo esperado ({view.text.toLowerCase()}
                ). Al cerrar, esta diferencia queda registrada y la caja no se
                puede reabrir. ¿Cerrar de todos modos?
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => (step === "confirm" ? setStep("form") : onClose())}
              disabled={isSubmitting}
              className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50 sm:flex-1"
            >
              {step === "confirm" ? "Volver a contar" : "Cancelar"}
            </button>
            <button
              type="submit"
              disabled={!hasValue || isSubmitting}
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1 ${
                step === "confirm"
                  ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                  : "bg-rose-600 text-white hover:bg-rose-500"
              }`}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {step === "confirm"
                ? "Cerrar con diferencia"
                : "Confirmar cierre"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
