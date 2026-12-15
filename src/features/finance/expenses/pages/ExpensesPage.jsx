import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Receipt, User } from "lucide-react";
import { useExpenses } from "../hooks/useExpenses";
import DataTable from "../../../../shared/components/ui/DataTable";
import CreateExpenseModal from "../modals/CreateExpenseModal";
import { usePageTour } from "../../../../tours/usePageTour";
import { useBreakpoint } from "../../../../tours/useBreakpoint";
import { createExpensesTour } from "../../../../tours/steps/expensesTour";
import {
  getGeneralExpenseColumns,
  getSalaryExpenseColumns,
} from "../components/ExpenseColumns";
import PageHeader from "../../../../shared/components/ui/PageHeader";
import BranchSelector from "../../../../shared/components/ui/BranchSelector";
import PrimaryButton from "../../../../shared/components/ui/PrimaryButton";

export default function ExpensesPage() {
  const [activeTab, setActiveTab] = useState("GENERAL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isMobile = useBreakpoint();
  const navigate = useNavigate();

  usePageTour("expenses", () => createExpensesTour({ isMobile }));

  const {
    expenses,
    pagination,
    isLoading,
    isCreating,
    error,
    createExpense,
    goToPage,
  } = useExpenses({ activeTab });

  const handleCreateExpense = async (expenseData) => {
    await createExpense(expenseData); // si falla, el hook avisa y el modal sigue abierto
    setIsModalOpen(false);
  };

  const columns = useMemo(() => {
    return activeTab === "PAYROLL"
      ? getSalaryExpenseColumns()
      : getGeneralExpenseColumns();
  }, [activeTab]);

  return (
    <div id="panel-expenses" className="space-y-4 lg:space-y-6">
      {/* Encabezado */}
      <PageHeader
        className="mb-1"
        eyebrow="Finanzas"
        title="Gestión de gastos"
        description="Gestión de pagos de nómina de tus empleados y salidas operativas"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <BranchSelector />
            <PrimaryButton
              id="new-expense-button"
              onClick={() => setIsModalOpen(true)}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-sm font-medium text-indigo-200 transition-colors hover:bg-indigo-500/20"
            >
              <Plus className="h-4 w-4" />
              Registrar gasto
            </PrimaryButton>
          </div>
        }
      />

      {/* Pestañas de Filtrado */}
      <div id="expenses-tabs" className="flex border-b border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab("GENERAL")}
          className={`pb-3 text-sm font-medium flex items-center gap-2 transition-colors border-b-2 cursor-pointer ${
            activeTab === "GENERAL"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Receipt className="w-4 h-4" />
          Gastos Operativos
        </button>

        <button
          onClick={() => setActiveTab("PAYROLL")}
          className={`pb-3 text-sm font-medium flex items-center gap-2 transition-colors border-b-2 cursor-pointer ${
            activeTab === "PAYROLL"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <User className="w-4 h-4" />
          Pagos de Salarios / Nómina
        </button>
      </div>

      {activeTab === "PAYROLL" && (
        <div
          id="expenses-payroll-banner"
          className="flex flex-col gap-2 rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4 text-sm text-indigo-100 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            Estos son los pagos de nómina ya realizados. Para pagar a un
            empleado, genera su liquidación y regístrale el pago.
          </p>
          <button
            onClick={() => navigate("/payroll")}
            className="shrink-0 cursor-pointer rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Ir a Liquidaciones
          </button>
        </div>
      )}

      {/* Alerta de Error */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Tabla Paginada de Lado del Servidor */}
      <DataTable
        id="expenses-table"
        serverSide={true}
        data={expenses}
        columns={columns}
        isLoading={isLoading}
        page={pagination.currentPage + 1}
        totalPage={pagination.totalPages}
        totalElements={pagination.totalElements}
        pageSize={pagination.pageSize}
        hasNext={pagination.hasNext}
        hasPrevious={pagination.hasPrevious}
        onPageChange={(newPage1Based) => {
          goToPage(newPage1Based - 1);
        }}
        emptyMessage={
          isLoading
            ? "Cargando egresos..."
            : activeTab === "PAYROLL"
              ? "No hay egresos por pagos de salarios registrados."
              : "No hay gastos operacionales registrados."
        }
      />

      {/* Modal de Creación */}
      <CreateExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateExpense}
        isLoading={isCreating}
      />
    </div>
  );
}
