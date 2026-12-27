import type { ReactNode } from "react";
import Modal from "./Modal";
import Button from "./Button";

const TITLE_ID = "confirm-modal-title";

interface ConfirmModalProps {
    isOpen: boolean;
    title: string;
    description: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmingLabel?: string;
    isConfirming?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmModal({
    isOpen,
    title,
    description,
    confirmLabel = "Excluir",
    cancelLabel = "Cancelar",
    confirmingLabel = "Excluindo...",
    isConfirming = false,
    onConfirm,
    onCancel,
}: ConfirmModalProps) {
    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onCancel} titleId={TITLE_ID}>
            <div className="flex flex-col gap-4">
                <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                    {title}
                </h2>
                <div className="text-sm text-(--color-dark)">{description}</div>
                <div className="flex justify-end gap-3 mt-2">
                    <Button type="button" variant="secondary" onClick={onCancel} disabled={isConfirming}>
                        {cancelLabel}
                    </Button>
                    <Button
                        type="button"
                        variant="secondary"
                        className="text-(--color-danger)"
                        onClick={onConfirm}
                        disabled={isConfirming}
                    >
                        {isConfirming ? confirmingLabel : confirmLabel}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
