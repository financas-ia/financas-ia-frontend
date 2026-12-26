import { toast, type ToastContent, type ToastOptions } from "react-toastify";

/**
 * Toast de erro anunciado com prioridade pelo leitor de tela. Os demais tipos
 * usam `role="status"`, o padrão definido no `Toaster`.
 */
export function notifyError(content: ToastContent, options?: ToastOptions) {
    return toast.error(content, { role: "alert", ...options });
}
