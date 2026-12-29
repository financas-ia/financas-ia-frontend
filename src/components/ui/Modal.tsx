import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import Card from "./Card";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    /** Id do elemento de título do conteúdo, associado via `aria-labelledby` para leitores de tela. */
    titleId?: string;
    /** `panel`: lateral no computador e folha quase em tela cheia no celular. */
    variant?: "center" | "panel";
    /** No computador, o painel ocupa a tela inteira. */
    expanded?: boolean;
}

export default function Modal({ isOpen, onClose, children, titleId, variant = "center", expanded = false }: ModalProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    // Quem usa o modal costuma recriar `onClose` a cada renderização; guardado aqui,
    // isso não devolve o foco ao modal enquanto a pessoa digita.
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        containerRef.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            // Com outro modal aberto por dentro, o teclado é dele.
            if (containerRef.current?.querySelector('[aria-modal="true"]')) return;

            if (event.key === "Escape") {
                onCloseRef.current();
                return;
            }

            if (event.key !== "Tab") return;

            const focusableElements = containerRef.current?.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
            );
            if (!focusableElements || focusableElements.length === 0) return;

            const first = focusableElements[0];
            const last = focusableElements[focusableElements.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget) {
            onClose();
        }
    };

    return (
        <div
            className={`fixed inset-0 z-50 flex bg-(--color-overlay) animate-[fade-in_150ms_ease-out] ${
                variant === "panel" ? "items-end justify-end md:items-stretch" : "items-center justify-center p-4"
            }`}
            onClick={handleOverlayClick}
        >
            <Card
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className={`w-full ${expanded ? "max-w-none" : "max-w-md"} shadow-(--shadow-lg) outline-none animate-[modal-in_180ms_ease-out] ${
                    variant === "panel"
                        ? "flex h-[92dvh] flex-col !rounded-b-none !px-0 !pt-0 !pb-[env(safe-area-inset-bottom)] md:h-dvh md:!rounded-none"
                        : "max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-(--radius-lg)"
                }`}
            >
                {children}
            </Card>
        </div>
    );
}
