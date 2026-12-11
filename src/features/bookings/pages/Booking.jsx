import { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  Loader2,
  MapPin,
  ChevronRight,
  Sparkles,
  Building2,
} from "lucide-react";
import { bookingsApi } from "../services/bookingsApi";
import { useToast } from "../../../contexts/ToastContext";
import { BookingProgress } from "./BookingProgress";
import { BookingSuccess } from "./BookingSuccess";
import { BookingError } from "./BookingError";
import { StepService } from "../components/StepService";
import { SelectSpecialist } from "../components/SelectSpecialist";
import { StepDateTime } from "../components/StepDateTime";
import { StepCustomerData } from "../components/StepCustomerData";

// Normaliza LocalTime ("09:30:00" o "09:30") a "HH:mm"
function normalizeTimeSlot(raw) {
  if (!raw) return "";
  if (Array.isArray(raw)) {
    const [h = 0, m = 0] = raw;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }
  const [h = "00", m = "00"] = String(raw).split(":");
  return `${h.padStart(2, "0")}:${m.padStart(2, "0")}`;
}

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export default function Booking() {
  const { barberSlug } = useParams();
  const { showError } = useToast();

  const [barbershop, setBarbershop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const [step, setStep] = useState(1);

  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  // Se incrementa para volver a consultar los horarios (por ejemplo, si alguien tomó el hueco antes que tú)
  const [slotsRefresh, setSlotsRefresh] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customerData, setCustomerData] = useState({
    name: "",
    lastname: "",
    email: "",
    phone: "",
    reason: "",
  });

  // Cargar información pública del negocio
  useEffect(() => {
    if (!barberSlug) {
      setError(true);
      setLoading(false);
      return;
    }

    const load = async () => {
      try {
        const data = await bookingsApi.getBarbershopBySlug(barberSlug);
        setBarbershop(data);

        // Si el negocio tiene una sola sucursal, avanzamos directo a servicios
        if (data?.branches?.length === 1) {
          setSelectedBranch(data.branches[0]);
          setStep(2);
        }
      } catch (err) {
        console.error("Error al cargar el negocio:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [barberSlug]);

  const totalPrice = useMemo(
    () =>
      selectedServices.reduce(
        (total, service) => total + Number(service.price || 0),
        0,
      ),
    [selectedServices],
  );

  const totalDuration = useMemo(
    () =>
      selectedServices.reduce(
        (total, service) => total + Number(service.duration || 0),
        0,
      ),
    [selectedServices],
  );

  const availableEmployees = useMemo(() => {
    if (!selectedBranch || !barbershop?.employees) return [];
    return barbershop.employees.filter(
      (employee) => employee.branchId === selectedBranch.id,
    );
  }, [selectedBranch, barbershop]);

  // Consultar horarios disponibles (el backend recibe el primer servicio como paso base)
  useEffect(() => {
    if (
      !selectedBranch ||
      !selectedEmployee ||
      !selectedDate ||
      selectedServices.length === 0 ||
      !barbershop
    ) {
      setAvailableSlots([]);
      return;
    }

    let cancelled = false;

    const loadSlots = async () => {
      setIsLoadingSlots(true);
      setAvailableSlots([]);

      try {
        const baseService = selectedServices[0];
        const rawSlots = await bookingsApi.getAvailableSlots({
          tenantId: barbershop.tenantId,
          branchId: selectedBranch.id,
          userId: selectedEmployee.id,
          businessServiceId: baseService.id,
          date: selectedDate,
        });

        if (cancelled) return;

        const normalized = (Array.isArray(rawSlots) ? rawSlots : [])
          .map(normalizeTimeSlot)
          .filter(Boolean);

        // Si hay varios servicios, filtramos los inicios que no tienen bloques contiguos suficientes
        const baseDuration = Number(baseService.duration || 0);
        if (baseDuration > 0 && totalDuration > baseDuration) {
          const requiredBlocks = Math.ceil(totalDuration / baseDuration);
          const slotSet = new Set(normalized);

          const validMultiServiceSlots = normalized.filter((slot) => {
            const startMin = timeToMinutes(slot);
            for (let i = 1; i < requiredBlocks; i++) {
              const nextMin = startMin + i * baseDuration;
              const nextH = String(Math.floor(nextMin / 60)).padStart(2, "0");
              const nextM = String(nextMin % 60).padStart(2, "0");
              if (!slotSet.has(`${nextH}:${nextM}`)) {
                return false;
              }
            }
            return true;
          });

          setAvailableSlots(validMultiServiceSlots);
        } else {
          setAvailableSlots(normalized);
        }
      } catch (err) {
        console.error("Error al consultar horarios:", err);
        if (!cancelled) {
          setAvailableSlots([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingSlots(false);
        }
      }
    };

    loadSlots();

    return () => {
      cancelled = true;
    };
  }, [
    selectedBranch,
    selectedEmployee,
    selectedDate,
    selectedServices,
    totalDuration,
    barbershop,
    slotsRefresh,
  ]);

  const handleCustomerChange = (field, value) => {
    setCustomerData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleBranchSelect = (branch) => {
    setSelectedBranch(branch);
    setSelectedEmployee(null);
    setSelectedDate("");
    setSelectedTime("");
    setAvailableSlots([]);
    setStep(2);
  };

  const handleServicesChange = (services) => {
    setSelectedServices(services);
    setSelectedEmployee(null);
    setSelectedDate("");
    setSelectedTime("");
    setAvailableSlots([]);
  };

  const handleEmployeeSelect = (employee) => {
    setSelectedEmployee(employee);
    setSelectedDate("");
    setSelectedTime("");
    setAvailableSlots([]);
    setStep(4);
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedTime("");
    setAvailableSlots([]);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();

    if (
      !selectedBranch ||
      !selectedEmployee ||
      selectedServices.length === 0 ||
      !selectedDate ||
      !selectedTime
    ) {
      showError("Completa todos los pasos de la reserva.");
      return;
    }

    setIsSubmitting(true);

    try {
      // TODO(timezone): appointmentDate + appointmentTime are currently sent as
      // separate local values. Confirm the contract uses the tenant's time zone
      // and have the backend resolve them to an instant using that tenant ZoneId.
      await bookingsApi.createAppointment(barbershop.tenantId, {
        branchId: selectedBranch.id,
        employeeId: selectedEmployee.id,
        serviceOfferingIds: selectedServices.map((service) => service.id),
        customerName: customerData.name.trim(),
        customerLastname: customerData.lastname.trim(),
        customerEmail: customerData.email.trim(),
        customerNumber: customerData.phone.trim(),
        appointmentDate: selectedDate,
        appointmentTime:
          selectedTime.length === 5 ? `${selectedTime}:00` : selectedTime,
        reason: customerData.reason?.trim() || null,
      });

      setBookingSuccess(true);
    } catch (err) {
      console.error("Error al agendar:", err);
      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "No se pudo confirmar la reserva. Verifica el horario o tus datos.";
      showError(backendMessage);

      // 409 = el hueco ya fue tomado (restricción de la base de datos); 400 = horario o datos no válidos.
      // En ambos casos se vuelve a la elección de hora y se actualizan los horarios libres.
      const status = err?.response?.status;
      if (status === 409 || (status === 400 && /horario|cita|disponib/i.test(backendMessage))) {
        setSelectedTime("");
        setSlotsRefresh((n) => n + 1);
        setStep(4);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetBooking = () => {
    setBookingSuccess(false);
    setSelectedServices([]);
    setSelectedEmployee(null);
    setSelectedDate("");
    setSelectedTime("");
    setAvailableSlots([]);
    setCustomerData({
      name: "",
      lastname: "",
      email: "",
      phone: "",
      reason: "",
    });

    if (barbershop?.branches?.length === 1) {
      setSelectedBranch(barbershop.branches[0]);
      setStep(2);
    } else {
      setSelectedBranch(null);
      setStep(1);
    }
  };

  const fmt = (dateStr) =>
    dateStr
      ? new Date(`${dateStr}T00:00:00`).toLocaleDateString("es-CO", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })
      : "—";

  const timeFmt = (timeStr) => {
    if (!timeStr) return "—";
    const [hours, minutes] = timeStr.split(":");
    const timeObj = new Date();
    timeObj.setHours(Number(hours), Number(minutes), 0, 0);

    return (
      new Intl.DateTimeFormat("es-CO", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(timeObj) || "—"
    );
  };

  // Fondo ambiental compartido (mismo sistema que Landing.jsx)
  const AmbientBackground = () => (
    <div className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-125 w-225 rounded-full bg-indigo-600/15 blur-[120px]" />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );

  if (loading) {
    return (
      <div className="relative min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <AmbientBackground />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
          </div>
          <p className="text-sm text-slate-400 animate-pulse">
            Cargando agenda...
          </p>
        </div>
      </div>
    );
  }

  if (error || !barbershop) {
    return <BookingError />;
  }

  if (bookingSuccess) {
    return (
      <BookingSuccess
        barbershop={barbershop}
        selectedBranch={selectedBranch}
        selectedServices={selectedServices}
        selectedEmployee={selectedEmployee}
        totalPrice={totalPrice}
        totalDuration={totalDuration}
        selectedDate={fmt(selectedDate)}
        selectedTime={timeFmt(selectedTime)}
        customerData={customerData}
        onNewBooking={handleResetBooking}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden selection:bg-indigo-500/30 selection:text-indigo-200">
      <AmbientBackground />

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        {/* Encabezado del negocio */}
        <header className="text-center space-y-3">
          {barbershop.logoUrl ? (
            <figure className="w-16 h-16 rounded-2xl border border-white/10 bg-slate-900/90 p-1 shadow-xl overflow-hidden mx-auto">
              <img
                src={barbershop.logoUrl}
                alt={`Logo de ${barbershop.tenantName}`}
                className="w-full h-full object-cover rounded-xl"
              />
            </figure>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/10">
              <span className="text-2xl font-extrabold bg-linear-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                {barbershop.tenantName
                  ?.split(" ")
                  .slice(0, 2)
                  .map((word) => word[0])
                  .join("")
                  .toUpperCase()}
              </span>
            </div>
          )}

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium">
              <Sparkles className="w-3 h-3" />
              Reserva online 24/7
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {barbershop.tenantName}
            </h1>

            <p className="text-sm text-slate-400 mt-1">
              Agenda tu cita en segundos sin llamadas ni esperas
            </p>
          </div>
        </header>

        {/* Barra de progreso */}
        <BookingProgress current={step} />

        {/* Tarjeta principal del Wizard (Glassmorphism Bento) */}
        <div className="relative">
          <div className="pointer-events-none absolute -inset-2 rounded-3xl bg-indigo-500/10 blur-2xl" />

          <div className="relative rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-5 sm:p-7 shadow-xl">
            {/* Paso 1: Sucursal */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-indigo-400" />
                    Selecciona una sucursal
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Elige la sede donde deseas recibir tu atención.
                  </p>
                </div>

                <div className="space-y-3">
                  {barbershop.branches?.map((branch) => {
                    const isSelected = selectedBranch?.id === branch.id;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => handleBranchSelect(branch)}
                        className={`group w-full flex items-center gap-4 rounded-xl border p-4 text-left transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "border-indigo-500/60 bg-indigo-500/10 shadow-lg shadow-indigo-500/10"
                            : "border-white/10 bg-white/3 hover:border-indigo-500/40 hover:bg-white/[0.07]"
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <MapPin className="w-5 h-5 text-indigo-400" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-white text-sm sm:text-base">
                            {branch.name}
                          </p>
                          {branch.address && (
                            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 truncate">
                              {branch.address}
                            </p>
                          )}
                        </div>

                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    );
                  })}

                  {(!barbershop.branches ||
                    barbershop.branches.length === 0) && (
                    <div className="rounded-xl border border-white/10 bg-slate-950/60 p-8 text-center">
                      <MapPin className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                      <p className="text-sm font-medium text-slate-300">
                        No hay sucursales disponibles
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Este negocio aún no tiene sedes habilitadas para
                        reservas.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Paso 2: Servicios */}
            {step === 2 && (
              <StepService
                services={barbershop.services || []}
                selectedServices={selectedServices}
                onChange={handleServicesChange}
                onNext={() => setStep(3)}
                onBack={() => setStep(1)}
                showBack={barbershop.branches?.length > 1}
                branch={selectedBranch}
              />
            )}

            {/* Paso 3: Especialista */}
            {step === 3 && (
              <SelectSpecialist
                employees={availableEmployees}
                selectedEmployee={selectedEmployee}
                onSelect={handleEmployeeSelect}
                onBack={() => setStep(2)}
                branch={selectedBranch}
              />
            )}

            {/* Paso 4: Fecha y hora */}
            {step === 4 && (
              <StepDateTime
                selectedDate={selectedDate}
                selectedTime={selectedTime}
                availableSlots={availableSlots}
                isLoadingSlots={isLoadingSlots}
                totalDuration={totalDuration}
                onDateChange={handleDateChange}
                onTimeSelect={setSelectedTime}
                onNext={() => setStep(5)}
                onBack={() => setStep(3)}
              />
            )}

            {/* Paso 5: Datos del cliente */}
            {step === 5 && (
              <StepCustomerData
                customerData={customerData}
                onChange={handleCustomerChange}
                onSubmit={handleConfirmBooking}
                onBack={() => setStep(4)}
                isSubmitting={isSubmitting}
                summary={{
                  branch: selectedBranch,
                  services: selectedServices,
                  totalPrice,
                  totalDuration,
                  employee: selectedEmployee,
                  date: fmt(selectedDate),
                  time: timeFmt(selectedTime),
                }}
              />
            )}
          </div>
        </div>

        {/* Pie de página */}
        <footer className="text-center pt-2">
          <p className="text-xs text-slate-500">
            Agenda impulsada por{" "}
            <a
              href="/"
              className="font-bold text-slate-300 hover:text-white transition-colors"
            >
              Razor<span className="text-indigo-400">yy</span>
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
