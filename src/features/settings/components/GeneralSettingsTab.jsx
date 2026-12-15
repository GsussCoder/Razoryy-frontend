import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Crown,
  Loader2,
  Upload,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useBranding } from "../../../contexts/BrandingContext";
import { usePermissions } from "../../../hooks/usePermissions";
import { FEATURES } from "../../../config/permissions";
import { useUpdateBusinessName } from "../hooks/useUpdateBusinessName";

const inputClass =
  "w-full min-w-0 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export function GeneralSettingsTab() {
  const { user } = useAuth();
  const { branding, uploadLogo, setBarberName } = useBranding();
  const { updateName, saving } = useUpdateBusinessName();
  const { can } = usePermissions();

  const [barberName, setBarberNameInput] = useState(branding.barberName || "");
  const [nameFeedback, setNameFeedback] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [logoFeedback, setLogoFeedback] = useState(null);

  const fileInputRef = useRef(null);
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const iconBadgeStyle = {
    color: primaryColor,
    backgroundColor: `color-mix(in srgb, ${primaryColor} 12%, transparent)`,
    borderColor: `color-mix(in srgb, ${primaryColor} 28%, transparent)`,
  };

  useEffect(() => {
    setBarberNameInput(branding.barberName || "");
  }, [branding.barberName]);

  const handleSaveName = async (e) => {
    e.preventDefault();
    const trimmed = barberName.trim();
    if (!trimmed) {
      setNameFeedback({
        type: "error",
        message: "El nombre del negocio no puede estar vacío.",
      });
      return;
    }

    setNameFeedback(null);
    try {
      await updateName(trimmed);
      setBarberName(trimmed);
      setNameFeedback({
        type: "success",
        message: "Nombre del negocio actualizado.",
      });
    } catch (err) {
      setNameFeedback({
        type: "error",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "No se pudo actualizar el nombre del negocio.",
      });
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/svg+xml",
      "image/webp",
    ];
    if (!validTypes.includes(file.type)) {
      setLogoFeedback({
        type: "error",
        message: "Solo se permiten archivos JPG, PNG, SVG o WebP.",
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoFeedback({
        type: "error",
        message: "El archivo no debe superar los 2MB.",
      });
      return;
    }

    setUploading(true);
    setLogoFeedback(null);

    try {
      await uploadLogo(file);
      setLogoFeedback({
        type: "success",
        message: "Logo actualizado correctamente.",
      });
    } catch (err) {
      setLogoFeedback({
        type: "error",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "Error al subir el logo.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleFocus = (e) => {
    e.target.style.borderColor = primaryColor;
    e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
  };

  const handleBlur = (e) => {
    e.target.style.borderColor = "";
    e.target.style.boxShadow = "none";
  };

  return (
    <div className="space-y-6">
      {/* Nombre del negocio */}
      <form
        id="business-name-form"
        onSubmit={handleSaveName}
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6"
      >
        <div className="mb-4 flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={iconBadgeStyle}
          >
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Nombre del negocio
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Se muestra en el panel interno y en la página pública de tu
              barbería.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={barberName}
            onChange={(e) => {
              setBarberNameInput(e.target.value);
              if (nameFeedback) setNameFeedback(null);
            }}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={saving}
            placeholder="Nombre de tu negocio"
            className={`${inputClass} sm:flex-1`}
          />

          <button
            type="submit"
            disabled={saving}
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 8px 20px -6px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              "Guardar"
            )}
          </button>
        </div>

        {nameFeedback && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
              nameFeedback.type === "error"
                ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {nameFeedback.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <span>{nameFeedback.message}</span>
          </div>
        )}
      </form>

      {/* Logo - solo para planes con BRAND_SETTINGS */}
      {can(FEATURES.BRAND_SETTINGS) && (
        <div id="logo-upload-section" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
          <div className="mb-4 flex items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
              style={iconBadgeStyle}
            >
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                Logo / Imagen del negocio
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Personaliza la identidad visual de tu marca.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {branding.logo ? (
              <img
                src={branding.logo}
                alt="Logo del negocio"
                className="h-24 w-24 rounded-2xl border border-slate-700/80 bg-slate-950/80 object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60">
                <Upload className="h-6 w-6 text-slate-500" />
              </div>
            )}

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                style={{
                  backgroundColor: primaryColor,
                  boxShadow: `0 8px 20px -6px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Subiendo...
                  </>
                ) : branding.logo ? (
                  "Cambiar logo"
                ) : (
                  "Subir logo"
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/svg+xml,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />

              <p className="text-xs text-slate-400">
                JPG, PNG, SVG o WebP. Máximo 2MB.
              </p>
            </div>
          </div>

          {logoFeedback && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                logoFeedback.type === "error"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {logoFeedback.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              )}
              <span>{logoFeedback.message}</span>
            </div>
          )}
        </div>
      )}

      {/* Membresía (solo lectura) */}
      <div id="membership-card" className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
        <div className="mb-4 flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
            style={iconBadgeStyle}
          >
            <Crown className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Plan de membresía
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Consulta el estado actual de tu suscripción.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="text-sm text-slate-300">
            Tu plan actual es{" "}
            <span
              className="ml-1 inline-flex rounded-lg border px-2.5 py-0.5 text-xs font-semibold text-white"
              style={{
                backgroundColor: `color-mix(in srgb, ${primaryColor} 15%, transparent)`,
                borderColor: `color-mix(in srgb, ${primaryColor} 32%, transparent)`,
              }}
            >
              {user?.membership?.toUpperCase() ?? "—"}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Para cambiar de plan, contacta con el equipo de Razoryy.
          </p>
        </div>
      </div>
    </div>
  );
}
