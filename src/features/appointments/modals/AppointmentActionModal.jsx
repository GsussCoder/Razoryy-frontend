import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  PlayCircle,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import Modal from "../../../shared/components/ui/Modal";
import {
  ACTION_META,
  PAYMENT_METHOD_OPTIONS,
  formatCurrency,
} from "../utils/appointmentFormatters";

const TONES = {
  sky: {
    box: "border-sky-500/30 bg-sky-500/10 text-sky-400",
    btn: "bg-sky-600 hover:bg-sky-500",
    Icon: ThumbsUp,
  },
  violet: {
    box: "border-violet-500/30 bg-violet-500/10 text-violet-400",
    btn: "bg-violet-600 hover:bg-violet-500",
    Icon: PlayCircle,
  },
  emerald: {
    box: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    btn: "bg-emerald-600 hover:bg-emerald-500",
    Icon: CheckCircle2,
  },
  rose: {
    box: "border-rose-500/30 bg-rose-500/10 text-rose-400",
    btn: "bg-rose-600 hover:bg-rose-500",
    Icon: XCircle,
  },
};

export function AppointmentActionModal({
  action,
  isSubmitting,
  onClose,
  onConfirm,
}) {
  const [paymentType, setPaymentType] = useState("CASH");
  const appointment = action?.appointment;
  const meta = ACTION_META[action?.type];
  const tone = TONES[meta?.tone] || TONES.rose;
  const Icon = tone.Icon;

  useEffect(() => {
    if (action) setPaymentType("CASH");
  }, [action]);

  const name = (
    <span className="font-semibold text-white">
      {appointment?._customerFullName}
    </span>
  );
  const amount = formatCurrency(appointment?._total);

  const body = {
    confirm: (
      <>
        Se confirmará la cita de {name} ({amount}).
      </>
    ),
    start: (
      <>
        Se marcará como <b>en proceso</b> la atención de {name}.
      </>
    ),
    complete: (
      <>
        Se finalizará la cita de {name} por{" "}
        <span className="font-semibold text-emerald-400">{amount}</span> y se
        registrará el cobro en la caja abierta de la sucursal (necesita una caja
        abierta).
      </>
    ),
    cancel: (
      <>
        Se cancelará la reserva de {name} ({amount}). Esta acción no se puede
        deshacer.
      </>
    ),
  }[action?.type];

  return (
    <Modal
      isOpen={Boolean(action)}
      onClose={() => !isSubmitting && onClose()}
      title={meta?.title || ""}
      size="md"
    >
      {appointment && meta && (
        <div className="space-y-5">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${tone.box}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-sm leading-relaxed text-slate-300">{body}</p>
          </div>

          {action.type === "complete" && (
            <label className="block text-sm text-slate-300">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Método de pago
              </span>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              >
                {PAYMENT_METHOD_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-800 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50 sm:w-auto"
            >
              Volver
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onConfirm(paymentType)}
              className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-50 sm:w-auto ${tone.btn}`}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{meta.cta}</span>
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
