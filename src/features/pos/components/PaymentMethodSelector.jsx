import { Banknote, ArrowLeftRight } from "lucide-react";
import { PAYMENT_METHOD_OPTIONS } from "../../../lib/format";
import { useBranding } from "../../../contexts/BrandingContext";

const ICONS = { CASH: Banknote, TRANSFER: ArrowLeftRight };

export default function PaymentMethodSelector({
  value,
  onChange,
  disabled = false,
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  return (
    <div
      role="radiogroup"
      aria-label="Método de pago"
      className="grid grid-cols-2 gap-2"
    >
      {PAYMENT_METHOD_OPTIONS.map((option) => {
        const Icon = ICONS[option.id];
        const active = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            style={
              active
                ? { backgroundColor: primaryColor, borderColor: primaryColor }
                : undefined
            }
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
              active
                ? "text-white shadow-md"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:bg-slate-800"
            }`}
          >
            <Icon className="h-4 w-4" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
