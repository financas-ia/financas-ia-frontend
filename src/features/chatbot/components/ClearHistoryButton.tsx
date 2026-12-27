import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { notifyError } from "@/lib/notify";

interface ClearHistoryButtonProps {
    /** Apaga o histórico no servidor. */
    clear: () => Promise<void>;
    /** Chamado só quando o servidor confirma, para limpar a tela. */
    onCleared: () => void;
    disabled: boolean;
    /** O que a confirmação avisa que será apagado. */
    description: string;
}

/**
 * Ação de apagar o histórico de uma conversa, com confirmação. Fica disponível
 * mesmo com a tela vazia: o histórico continua no servidor.
 */
export default function ClearHistoryButton({ clear, onCleared, disabled, description }: ClearHistoryButtonProps) {
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isClearing, setIsClearing] = useState(false);

    const confirm = async () => {
        setIsClearing(true);
        try {
            await clear();
            onCleared();
            toast.success("Histórico apagado.");
            setIsConfirmOpen(false);
        } catch {
            notifyError("Não foi possível apagar o histórico.");
        }
        setIsClearing(false);
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setIsConfirmOpen(true)}
                disabled={disabled}
                className="flex items-center gap-1.5 rounded-(--radius-md) p-2 text-sm text-(--color-muted) hover:bg-(--color-background) hover:text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary) disabled:opacity-50"
            >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Apagar histórico</span>
            </button>
            <ConfirmModal
                isOpen={isConfirmOpen}
                title="Apagar histórico?"
                description={description}
                confirmLabel="Apagar"
                confirmingLabel="Apagando..."
                isConfirming={isClearing}
                onConfirm={() => void confirm()}
                onCancel={() => setIsConfirmOpen(false)}
            />
        </>
    );
}
