import { useMemo } from "react";
import { getAppointmentTotal } from "../utils/appointmentFormatters";
import { OPEN_STATUSES } from "../utils/statusConfig";

export function useAppointmentsSummary(scopedAppointments) {
  return useMemo(() => {
    const counts = {
      ALL: 0,
      RESERVED: 0,
      CONFIRMED: 0,
      IN_PROCESS: 0,
      FINISHED: 0,
      CANCELLED: 0,
    };
    let confirmedRevenue = 0;
    let pendingRevenue = 0;
    let lostRevenue = 0;

    scopedAppointments.forEach((appt) => {
      counts.ALL += 1;
      if (appt._statusKey in counts) counts[appt._statusKey] += 1;

      const total = appt._total ?? getAppointmentTotal(appt);
      if (appt._statusKey === "FINISHED") confirmedRevenue += total;
      else if (OPEN_STATUSES.includes(appt._statusKey)) pendingRevenue += total;
      else if (appt._statusKey === "CANCELLED") lostRevenue += total;
    });

    const openCount = counts.RESERVED + counts.CONFIRMED + counts.IN_PROCESS;
    const averageTicket =
      counts.FINISHED > 0
        ? confirmedRevenue / counts.FINISHED
        : openCount > 0
          ? pendingRevenue / openCount
          : 0;
    const closedCount = counts.FINISHED + counts.CANCELLED;
    const completionRate =
      closedCount > 0 ? Math.round((counts.FINISHED / closedCount) * 100) : 0;

    return {
      counts,
      confirmedRevenue,
      pendingRevenue,
      lostRevenue,
      openCount,
      averageTicket,
      completionRate,
    };
  }, [scopedAppointments]);
}
