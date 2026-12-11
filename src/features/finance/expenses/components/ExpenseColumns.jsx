import { Wallet, Calendar, User, DollarSign } from "lucide-react";
import { formatCurrency } from "../../../../lib/format";

const EXPENSE_TYPE_LABELS = {
  SUPPLIES: "Suministros",
  PAYROLL: "Nómina",
  UTILITIES: "Servicios básicos",
  WATER_BILL: "Factura de Agua",
  ELECTRICITY_BILL: "Factura de Luz",
  SYSTEM_PAYMENT: "Pago del Sistema",
  RENT: "Renta / Arriendo",
};

const PAYMENT_TYPE_LABELS = {
  CASH: "Efectivo",
  TRANSFER: "Transferencia",
};

const formatDate = (val) => {
  if (!val) return <span className="text-slate-500">—</span>;
  const date = new Date(val);
  return (
    <span className="text-xs text-slate-300">
      {date.toLocaleDateString("es-CO")} -{" "}
      {date.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}
    </span>
  );
};

export const getGeneralExpenseColumns = () => [
  {
    header: "Descripción",
    accessor: "description",
    render: (val, row) => (
      <div className="flex flex-col">
        <span className="font-medium text-white">{val}</span>
        <span className="text-xs text-slate-400">
          {EXPENSE_TYPE_LABELS[row.expenseType] || row.expenseType}
        </span>
      </div>
    ),
  },
  {
    header: "Monto",
    accessor: "amount",
    render: (val) => (
      <span className="font-semibold tabular-nums text-rose-400">
        -{formatCurrency(val)}
      </span>
    ),
  },
  {
    header: "Origen de Fondos",
    accessor: "boxDate",
    render: (boxDate) =>
      boxDate ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
          <Wallet className="h-3.5 w-3.5" />
          Caja del día {new Date(boxDate).toLocaleDateString("es-CO")}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
          <Calendar className="h-3.5 w-3.5" />
          Gasto General
        </span>
      ),
  },
  {
    header: "Método de Pago",
    accessor: "paymentType",
    render: (val) => (
      <span className="text-xs font-medium text-slate-300">
        {PAYMENT_TYPE_LABELS[val] || val}
      </span>
    ),
  },
  {
    header: "Fecha",
    accessor: "createdAt",
    render: formatDate,
  },
];

export const getSalaryExpenseColumns = () => [
  {
    header: "Encargado",
    accessor: "userName",
    render: (val, row) => (
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-slate-300">
          <User className="h-4 w-4" />
        </div>
        <div className="flex flex-col">
          <span className="font-medium text-white">{val || "—"}</span>
          <span className="text-xs text-slate-400">{row.description}</span>
        </div>
      </div>
    ),
  },
  {
    header: "Monto Entregado",
    accessor: "amount",
    render: (val) => (
      <span className="font-semibold tabular-nums text-emerald-300">
        {formatCurrency(val)}
      </span>
    ),
  },
  {
    header: "Método de Pago",
    accessor: "paymentType",
    render: (val) => (
      <span className="text-xs font-medium text-slate-300">
        {PAYMENT_TYPE_LABELS[val] || val}
      </span>
    ),
  },
  {
    header: "Origen del Pago",
    accessor: "boxDate",
    render: (boxDate) =>
      boxDate ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
          <Wallet className="h-3.5 w-3.5" />
          Caja del día {new Date(boxDate).toLocaleDateString("es-CO")}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
          <DollarSign className="h-3.5 w-3.5" />
          Transferencia / Externo
        </span>
      ),
  },
  {
    header: "Fecha de Pago",
    accessor: "createdAt",
    render: formatDate,
  },
];
