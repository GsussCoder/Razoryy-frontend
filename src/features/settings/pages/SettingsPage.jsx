import { useMemo, useState } from "react";
import { Clock, SlidersHorizontal } from "lucide-react";
import { useBranding } from "../../../contexts/BrandingContext";
import { usePermissions } from "../../../hooks/usePermissions";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createSettingsTour } from "../../../tours/steps/settingsTour";
import { GeneralSettingsTab } from "../components/GeneralSettingsTab";
import { BusinessHoursTab } from "../components/BusinessHoursTab";
import PageHeader from "../../../shared/components/ui/PageHeader";

const SETTINGS_TABS = [
  {
    id: "general",
    label: "General",
    icon: SlidersHorizontal,
    component: GeneralSettingsTab,
  },
  {
    id: "business-hours",
    label: "Horarios de atención",
    icon: Clock,
    component: BusinessHoursTab,
  },
];

export default function SettingsPage() {
  const { branding } = useBranding();
  const { can } = usePermissions();
  const isMobile = useBreakpoint();

  const primaryColor = branding?.primaryColor || "#4f46e5";

  usePageTour("settings", () => createSettingsTour({ isMobile }));

  const visibleTabs = useMemo(
    () => SETTINGS_TABS.filter((tab) => !tab.permission || can(tab.permission)),
    [can],
  );

  const [activeTabId, setActiveTabId] = useState(
    () => visibleTabs[0]?.id ?? "general",
  );

  const activeTab =
    visibleTabs.find((tab) => tab.id === activeTabId) ?? visibleTabs[0];
  const ActiveComponent = activeTab?.component;

  return (
    <div id="panel-settings" className="space-y-6">
      {/* Encabezado */}
      <PageHeader
        className="mb-1"
        eyebrow="Negocio"
        title={"Configuración"}
        description={
          "Administra la identidad, los horarios y las preferencias operativas de tu negocio."
        }
      />

      {/* Navegación por pestañas */}
      <div
        id="settings-tabs"
        role="tablist"
        aria-label="Secciones de configuración"
        className="flex w-full gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5 sm:inline-flex sm:w-auto sm:max-w-full"
      >
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTab?.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`settings-tabpanel-${tab.id}`}
              id={`settings-tab-${tab.id}`}
              onClick={() => setActiveTabId(tab.id)}
              style={
                isActive
                  ? {
                      backgroundColor: `color-mix(in srgb, ${primaryColor} 14%, transparent)`,
                      borderColor: `color-mix(in srgb, ${primaryColor} 35%, transparent)`,
                    }
                  : undefined
              }
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "text-white shadow-sm"
                  : "border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
              }`}
            >
              <Icon
                className="h-4 w-4"
                style={isActive ? { color: primaryColor } : undefined}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Contenido de la pestaña activa */}
      {ActiveComponent && (
        <div
          role="tabpanel"
          id={`settings-tabpanel-${activeTab.id}`}
          aria-labelledby={`settings-tab-${activeTab.id}`}
          className="w-full animate-in fade-in duration-200"
        >
          <ActiveComponent />
        </div>
      )}
    </div>
  );
}
