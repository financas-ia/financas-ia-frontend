import { Slide, ToastContainer, type CloseButtonProps, type IconProps } from "react-toastify";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import "@/components/ui/Toaster.css";

const ICONS = {
    success: CircleCheck,
    error: CircleAlert,
    warning: TriangleAlert,
    info: Info,
    default: Info,
};

function ToastIcon({ type }: IconProps) {
    const Icon = ICONS[type];
    return <Icon size={20} aria-hidden="true" />;
}

function CloseButton({ closeToast }: CloseButtonProps) {
    return (
        <button
            type="button"
            className="toast-close"
            aria-label="Fechar notificação"
            onClick={(event) => {
                event.stopPropagation();
                closeToast(true);
            }}
        >
            <X size={16} aria-hidden="true" />
        </button>
    );
}

/** Configuração única dos toasts; o visual vem dos tokens de `index.css`. */
export default function Toaster() {
    return (
        <ToastContainer
            position="top-right"
            autoClose={6000}
            limit={3}
            draggablePercent={35}
            newestOnTop
            transition={Slide}
            role="status"
            icon={ToastIcon}
            closeButton={CloseButton}
            aria-label="Notificações (Alt+T)"
        />
    );
}
