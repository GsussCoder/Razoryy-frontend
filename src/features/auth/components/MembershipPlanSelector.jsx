import { MEMBERSHIP_PLANS } from "../constants/plans";

export default function MembershipPlanSelector({ value, onChange }) {
  return (
    <div className="space-y-2.5">
      {MEMBERSHIP_PLANS.map((plan) => {
        const isSelected = value === plan.value;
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
              onChange={onChange}
              className="mt-1 accent-indigo-500"
            />
            <div className="flex-1 min-w-0">
              <span className="text-sm font-semibold text-white">
                {plan.label}
              </span>
              <p className="text-xs text-slate-400 mt-0.5">
                {plan.description}
              </p>
            </div>
            <span className="text-sm font-bold text-white shrink-0">
              ${plan.price}
              <span className="text-slate-400 font-normal text-xs">/mes</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
