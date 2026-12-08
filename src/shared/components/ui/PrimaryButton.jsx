import { useBranding } from "../../../contexts/BrandingContext";

export default function PrimaryButton({
  children,
  icon: Icon,
  className = "",
  style,
  type = "button",
  ...props
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  return (
    <button
      type={type}
      {...props}
      style={{
        backgroundColor: primaryColor,
        boxShadow: `0 0 20px -5px color-mix(in srgb, ${primaryColor} 50%, transparent)`,
        ...style,
      }}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {Icon && <Icon className="h-4 w-4 shrink-0" />}
      {children}
    </button>
  );
}
