import { useAuth } from "../../../contexts/AuthContext";
import PageHeader from "../../../shared/components/ui/PageHeader";
import { ChangePasswordForm } from "../components/ChangePasswordForm";
import { PushNotificationsCard } from "../components/PushNotificationsCard";
import { RestartTourCard } from "../components/RestartTourCard";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createAccountTour } from "../../../tours/steps/accountTour";

const EXCLUDED_ROLES = ["superadmin"];

export default function UserAccount() {
  const { user } = useAuth();
  const showTourButton = !!user && !EXCLUDED_ROLES.includes(user.role);
  const isMobile = useBreakpoint();

  usePageTour("account", () =>
    createAccountTour({
      role: user?.role,
      isMobile,
    }),
  );

  return (
    <div id="panel-account" className="space-y-6">
      <PageHeader
        eyebrow="Mi cuenta"
        title="Mi perfil"
        description="Gestiona tu seguridad, notificaciones y tutoriales del sistema."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <ChangePasswordForm />
        </div>

        <div className="space-y-6">
          {showTourButton && <RestartTourCard />}
          <PushNotificationsCard />
        </div>
      </div>
    </div>
  );
}
