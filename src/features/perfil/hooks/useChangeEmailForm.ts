import { useState } from "react";
import { toast } from "react-toastify";
import { profileService } from "@/features/perfil/services/profile.service";
import { getApiErrorMessage } from "@/lib/apiError";
import { isValidEmail } from "@/lib/validators";

export interface ChangeEmailFormValues {
    currentPassword: string;
    newEmail: string;
    code: string;
}

const INITIAL_VALUES: ChangeEmailFormValues = { currentPassword: "", newEmail: "", code: "" };

/** Mensagens que o backend devolve em inglês nesse fluxo, traduzidas. */
const CHANGE_EMAIL_KNOWN_ERRORS: Record<string, string> = {
    "Invalid current password": "Senha atual incorreta.",
    "Email already used": "Este e-mail já está em uso.",
    "Invalid or expired code": "Código inválido ou expirado. Solicite um novo.",
};

/** Troca de e-mail em duas etapas: pede senha atual + novo e-mail, depois confirma com o código enviado por e-mail. */
export function useChangeEmailForm(onConfirmed: () => void) {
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
        }
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setIsSubmitting(true);
        try {
            await profileService.requestEmailChange({ currentPassword: values.currentPassword, newEmail: values.newEmail });
            toast.success("Enviamos um código de confirmação para o novo e-mail.");
            setStep(1);
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error, "Não foi possível solicitar a troca de e-mail.", CHANGE_EMAIL_KNOWN_ERRORS));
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
            toast.success("E-mail atualizado com sucesso!");
            setStep(0);
            setValues(INITIAL_VALUES);
            onConfirmed();
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error, "Não foi possível confirmar o código.", CHANGE_EMAIL_KNOWN_ERRORS));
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
