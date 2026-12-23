import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { profileService } from "@/features/perfil/services/profile.service";
import { getApiErrorMessage } from "@/lib/apiError";
import { clearSession } from "@/lib/auth";
import { isValidEmail } from "@/lib/validators";

export interface ChangeEmailFormValues {
    currentPassword: string;
    newEmail: string;
    code: string;
}

const INITIAL_VALUES: ChangeEmailFormValues = { currentPassword: "", newEmail: "", code: "" };

/** Mensagens que o backend devolve em inglês nesse fluxo, traduzidas. */
const CHANGE_EMAIL_KNOWN_ERRORS: Record<string, string> = {
    "Current password is incorrect": "Senha atual incorreta.",
    "New email must be different from the current email": "Informe um e-mail diferente do atual.",
    "Email already used": "Este e-mail já está em uso.",
    "Invalid or expired code": "Código inválido ou expirado. Solicite um novo.",
};

/** Limite de tentativas (429): o backend manda quanto falta em `Retry-After` (segundos). */
function getTooManyAttemptsMessage(error: unknown): string | null {
    if (!axios.isAxiosError(error) || error.response?.status !== 429) return null;

    const retryAfterSeconds = Number(error.response.headers?.["retry-after"]);
    if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) {
        const minutes = Math.ceil(retryAfterSeconds / 60);
        return minutes <= 1
            ? "Muitas tentativas. Tente novamente em 1 minuto."
            : `Muitas tentativas. Tente novamente em ${minutes} minutos.`;
    }
    return "Muitas tentativas. Tente novamente mais tarde.";
}

/**
 * Troca de e-mail em duas etapas: pede senha atual + novo e-mail, depois confirma com o código enviado por e-mail.
 *
 * Confirmar o código revoga todas as sessões no backend (o token usa o
 * e-mail como subject) — inclusive a atual. Por isso, ao confirmar, a sessão
 * local é limpa e o usuário é mandado para o login, em vez de tentar
 * recarregar o perfil com um token que já não vale mais.
 */
export function useChangeEmailForm(currentEmail: string) {
    const navigate = useNavigate();
    const [step, setStep] = useState<0 | 1>(0);
    const [values, setValues] = useState<ChangeEmailFormValues>(INITIAL_VALUES);
    const [errors, setErrors] = useState<Partial<Record<keyof ChangeEmailFormValues, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (field: keyof ChangeEmailFormValues, value: string) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    const handleRequestCode = async (event: React.FormEvent) => {
        event.preventDefault();

        const nextErrors: Partial<Record<keyof ChangeEmailFormValues, string>> = {};
        if (!values.currentPassword) nextErrors.currentPassword = "Informe sua senha atual.";
        if (!values.newEmail) {
            nextErrors.newEmail = "Informe o novo e-mail.";
        } else if (!isValidEmail(values.newEmail)) {
            nextErrors.newEmail = "Informe um e-mail válido.";
        } else if (values.newEmail.trim().toLowerCase() === currentEmail.trim().toLowerCase()) {
            nextErrors.newEmail = "Informe um e-mail diferente do atual.";
        }
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setIsSubmitting(true);
        try {
            await profileService.requestEmailChange({ currentPassword: values.currentPassword, newEmail: values.newEmail });
            toast.success("Enviamos um código de confirmação para o novo e-mail.");
            setStep(1);
        } catch (error: unknown) {
            const tooManyAttempts = getTooManyAttemptsMessage(error);
            toast.error(
                tooManyAttempts ??
                    getApiErrorMessage(error, "Não foi possível solicitar a troca de e-mail.", CHANGE_EMAIL_KNOWN_ERRORS)
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleConfirmCode = async (event: React.FormEvent) => {
        event.preventDefault();

        if (!values.code.trim()) {
            setErrors({ code: "Informe o código recebido por e-mail." });
            return;
        }

        setIsSubmitting(true);
        try {
            await profileService.confirmEmailChange(values.code.trim());
            clearSession();
            toast.success("E-mail atualizado! Faça login novamente com o novo e-mail.");
            navigate("/login", { replace: true });
        } catch (error: unknown) {
            const tooManyAttempts = getTooManyAttemptsMessage(error);
            toast.error(
                tooManyAttempts ?? getApiErrorMessage(error, "Não foi possível confirmar o código.", CHANGE_EMAIL_KNOWN_ERRORS)
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const cancel = () => {
        setStep(0);
        setValues(INITIAL_VALUES);
        setErrors({});
    };

    return { step, values, errors, isSubmitting, handleChange, handleRequestCode, handleConfirmCode, cancel };
}
