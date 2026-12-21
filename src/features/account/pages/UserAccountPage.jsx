// account/pages/UserAccountPage.jsx
import { useMemo, useState } from "react";
import { Shield, Bell, HelpCircle } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useBranding } from "../../../contexts/BrandingContext";
import PageHeader from "../../../shared/components/ui/PageHeader";
import { ChangePasswordForm } from "../components/ChangePasswordForm";
import { TelegramLinkCard } from "../components/TelegramLinkCard";
import { PushNotificationsCard } from "../components/PushNotificationsCard";
import { RestartTourCard } from "../components/RestartTourCard";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createAccountTour } from "../../../tours/steps/accountTour";

const EXCLUDED_ROLES = ["superadmin"];

export default function UserAccount() {
  const { user } = useAuth();
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const showTourButton = !!user && !EXCLUDED_ROLES.includes(user.role);
  const isMobile = useBreakpoint();

  usePageTour("account", () =>
    createAccountTour({ role: user?.role, isMobile }),
  );

  const tabs = useMemo(
    () => [
      {
        id: "security",
        label: "Seguridad",
        icon: Shield,
        component: ChangePasswordForm,
      },
      {
        id: "notifications",
        label: "Notificaciones",
        icon: Bell,
        component: NotificationsTab,
      },
      ...(showTourButton
        ? [
            {
              id: "help",
              label: "Ayuda",
              icon: HelpCircle,
              component: RestartTourCard,
            },
          ]
        : []),
    ],
    [showTourButton],
  );

  const [activeTabId, setActiveTabId] = useState(tabs[0].id);
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const ActiveComponent = activeTab.component;

  return (
    <div id="panel-account" className="space-y-6">
      <PageHeader
        eyebrow="Mi cuenta"
        title="Mi perfil"
        description="Gestiona tu seguridad, notificaciones y tutoriales del sistema."
      />

      <div
        id="account-tabs"
        role="tablist"
        aria-label="Secciones de mi cuenta"
        className="flex w-full gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5 sm:inline-flex sm:w-auto sm:max-w-full"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`account-tabpanel-${tab.id}`}
              id={`account-tab-${tab.id}`}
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

      <div
        role="tabpanel"
        id={`account-tabpanel-${activeTab.id}`}
        aria-labelledby={`account-tab-${activeTab.id}`}
        className="w-full animate-in fade-in duration-200"
      >
        <ActiveComponent />
      </div>
    </div>
  );
}

function NotificationsTab() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <TelegramLinkCard />
      {/* <PushNotificationsCard /> */}
    </div>
  );
}
