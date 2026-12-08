import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import Modal from "../ui/Modal";

export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  itemName,
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);

    try {
      await onConfirm();
      onClose();
    } catch (err) {
      console.error("Error al eliminar:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClose = () => {
    if (!isDeleting) onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Confirmar eliminación">
      <div className="space-y-5">
        <div className="flex items-start gap-3.5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/15 text-rose-400">
            <Trash2 className="h-4.5 w-4.5" />
          </div>

          <div className="min-w-0">
            <p className="text-sm leading-relaxed text-slate-200">
              ¿Estás seguro de que deseas eliminar{" "}
              <span className="font-semibold text-white">
                {itemName || "este elemento"}
              </span>
              ?
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Esta acción es permanente y no se puede deshacer.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end sm:gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            className="w-full cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition-all hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Eliminando...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Eliminar
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}