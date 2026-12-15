import { useState, useMemo } from "react";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Scissors,
  TrendingUp,
} from "lucide-react";
import { useAppointments } from "../hooks/useAppointments";
import { useAuth } from "../../../contexts/AuthContext";
import { useBranding } from "../../../contexts/BrandingContext";
import PageHeader from "../../../shared/components/ui/PageHeader";
import SummaryCard from "../../../shared/components/ui/SummaryCard";
import CalendarGrid from "../components/schedules-calendar/CalendarGrid";
import CalendarMobileView from "../components/schedules-calendar/CalendarMobileView";
import ScheduleCalendarModal from "../components/schedules-calendar/ScheduleCalendarModal";
import { usePageTour } from "../../../tours/usePageTour";
import { useBreakpoint } from "../../../tours/useBreakpoint";
import { createAgendaTour } from "../../../tours/steps/agendaTour";
import { formatCurrency } from "../../../lib/format";
import { formatDateKey, getWeekDays } from "../utils/dateHelpers";
import { getAppointmentTotal } from "../utils/appointmentFormatters";

export default function ScheduleCalendarPage() {
  const { user } = useAuth();
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";
  const isEmployee = user?.role === "employee";
  const role = isEmployee ? "EMPLOYEE" : "ADMIN";
  const {
    data: appointments = [],
    isLoading,
    runAction,
  } = useAppointments({ role });

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const isMobile = useBreakpoint();
  usePageTour("agenda", () => createAgendaTour({ role: user?.role, isMobile }));

  const weekDays = getWeekDays(currentDate);

  const handlePrevWeek = () => {
    const prev = new Date(currentDate);
    prev.setDate(prev.getDate() - 7);
    setCurrentDate(prev);
  };
  const handleNextWeek = () => {
    const next = new Date(currentDate);
    next.setDate(next.getDate() + 7);
    setCurrentDate(next);
  };
  const handleToday = () => setCurrentDate(new Date());

  const weekSummary = useMemo(() => {
    const weekKeys = new Set(weekDays.map(formatDateKey));
    const weekAppointments = appointments.filter((a) =>
      weekKeys.has(a.appointmentDate),
    );
    const todayKey = formatDateKey(new Date());
    const todayCount = weekAppointments.filter(
      (a) => a.appointmentDate === todayKey,
    ).length;
    const finished = weekAppointments.filter((a) => a.status === "FINISHED");
    const revenue = finished.reduce(
      (sum, a) => sum + getAppointmentTotal(a),
      0,
    );
    return {
      total: weekAppointments.length,
      today: todayCount,
      finished: finished.length,
      revenue,
    };
  }, [appointments, weekDays]);

  const handleAction = async (type, id, paymentType) => {
    setActionLoading(true);
    try {
      await runAction(type, id, paymentType);
      setSelectedAppointment(null);
    } catch {
      // toast del hook
    } finally {
      setActionLoading(false);
    }
  };

  const rangeLabel = `${weekDays[0]?.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
  })} – ${weekDays[6]?.toLocaleDateString("es-CO", { day: "numeric", month: "short" })}`;

  return (
    <section id="panel-agenda" className="space-y-5">
      <PageHeader
        className="mb-1"
        eyebrow={isEmployee ? "Mi agenda" : "Operaciones"}
        title="Agenda de citas"
        description="Visualiza y gestiona las reservas agendadas por tus clientes."
      />

      {/* KPIs */}
      <div id="agenda-kpi-grid" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={Calendar}
          label="Citas esta semana"
          value={weekSummary.total}
          subtitle="En la vista actual"
          accentColor={primaryColor}
        />
        <SummaryCard
          icon={Clock}
          label="Hoy"
          value={weekSummary.today}
          subtitle="Citas programadas"
          color="cyan"
        />
        <SummaryCard
          icon={Scissors}
          label="Finalizadas"
          value={weekSummary.finished}
          subtitle="Con cobro registrado"
          color="emerald"
        />
        <SummaryCard
          icon={TrendingUp}
          label="Ingresos semana"
          value={formatCurrency(weekSummary.revenue)}
          subtitle="Citas completadas"
          color="amber"
        />
      </div>

      {/* Toolbar semanal */}
      <div id="week-navigator" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToday}
            className="cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: primaryColor }}
          >
            Hoy
          </button>
          <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950/50">
            <button
              type="button"
              onClick={handlePrevWeek}
              className="cursor-pointer rounded-l-xl p-2 text-slate-400 transition hover:bg-slate-800/60 hover:text-white"
              title="Semana anterior"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <span className="border-x border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 tabular-nums">
              {rangeLabel}
            </span>
            <button
              type="button"
              onClick={handleNextWeek}
              className="cursor-pointer rounded-r-xl p-2 text-slate-400 transition hover:bg-slate-800/60 hover:text-white"
              title="Semana siguiente"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>

        {user?.barberSlug && (
          <div id="public-booking-link" className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-500 sm:inline">
              Link público:
            </span>
            <a
              href={`${window.location.origin}/booking/${user.barberSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/50 px-2.5 py-1 font-mono text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
            >
              <span className="max-w-40 truncate sm:max-w-60">
                /booking/{user.barberSlug}
              </span>
              <svg
                className="h-3 w-3 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>

            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(
                  `${window.location.origin}/booking/${user.barberSlug}`,
                );
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              title="Copiar enlace"
              className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-950/50 p-1.5 text-slate-400 transition hover:border-slate-700 hover:text-white"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-green-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        )}
      </div>

      <CalendarGrid
        weekDays={weekDays}
        appointments={appointments}
        isLoading={isLoading}
        onSelectAppointment={setSelectedAppointment}
        primaryColor={primaryColor}
      />
      <CalendarMobileView
        weekDays={weekDays}
        appointments={appointments}
        isLoading={isLoading}
        onSelectAppointment={setSelectedAppointment}
        primaryColor={primaryColor}
      />

      <ScheduleCalendarModal
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
        actionLoading={actionLoading}
        role={user?.role}
        onAction={handleAction}
      />
    </section>
  );
}
