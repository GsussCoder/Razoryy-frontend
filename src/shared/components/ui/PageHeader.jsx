import { useBranding } from "../../../contexts/BrandingContext";

export default function PageHeader({
  title,
  description,
  eyebrow,
  action,
  className = "",
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  return (
    <header
      className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="min-w-0 space-y-1.5">
        {eyebrow && (
          <p
            className="text-[10px] font-bold uppercase tracking-[0.16em]"
            style={{ color: primaryColor }}
          >
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-slate-400">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
