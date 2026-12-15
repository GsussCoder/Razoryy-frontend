import { useAuth } from "../../../contexts/AuthContext";
import PageHeader from "../../../shared/components/ui/PageHeader";
import { AppointmentsTab } from "../components/appointments/AppointmentsTab";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createAppointmentsTour } from "../../../tours/steps/appointmentsTour";

export default function AppointmentsPage() {
  const { user } = useAuth();
  const isEmployee = user?.role === "employee";
  const isMobile = useBreakpoint();

  usePageTour("appointments", () => createAppointmentsTour({ role: user?.role, isMobile }));

  return (
    <div id="panel-appointments" className="space-y-6">
      <PageHeader
        eyebrow={isEmployee ? "Mi agenda" : "Operaciones"}
        title={isEmployee ? "Mis citas" : "Gestión de citas"}
        description="Gestiona el estado de las citas: confirmar, iniciar, cobrar (finaliza la cita) o cancelar."
      />

      {/* key: al crear una cita se remonta la tabla para recargar */}
      <AppointmentsTab />
    </div>
  );
}
