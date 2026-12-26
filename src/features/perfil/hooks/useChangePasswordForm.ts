import { useState } from "react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";
import { profileService } from "@/features/perfil/services/profile.service";
import { getApiErrorMessage, getTooManyAttemptsMessage } from "@/lib/apiError";
import { getRefreshToken } from "@/lib/auth";
import { isValidPassword, PASSWORD_RULE_HINT } from "@/lib/validators";

export interface ChangePasswordFormValues {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
}

const INITIAL_VALUES: ChangePasswordFormValues = { currentPassword: "", newPassword: "", confirmNewPassword: "" };

/** Mensagens que o backend devolve em inglês nesse fluxo, traduzidas. */
const CHANGE_PASSWORD_KNOWN_ERRORS: Record<string, string> = {
    "Current password is incorrect": "Senha atual incorreta.",
    "New password must be different from the current password": "A nova senha deve ser diferente da senha atual.",
};

export function useChangePasswordForm() {
    const [values, setValues] = useState<ChangePasswordFormValues>(INITIAL_VALUES);
    const [errors, setErrors] = useState<Partial<Record<keyof ChangePasswordFormValues, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (field: keyof ChangePasswordFormValues, value: string) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        const nextErrors: Partial<Record<keyof ChangePasswordFormValues, string>> = {};
        if (!values.currentPassword) nextErrors.currentPassword = "Informe sua senha atual.";
        if (!values.newPassword) {
            nextErrors.newPassword = "Informe a nova senha.";
        } else if (!isValidPassword(values.newPassword)) {
            nextErrors.newPassword = PASSWORD_RULE_HINT;
        } else if (values.currentPassword && values.newPassword === values.currentPassword) {
            nextErrors.newPassword = "A nova senha deve ser diferente da senha atual.";
        }
        if (!values.confirmNewPassword) {
            nextErrors.confirmNewPassword = "Confirme a nova senha.";
        } else if (!nextErrors.newPassword && values.newPassword !== values.confirmNewPassword) {
            nextErrors.confirmNewPassword = "As senhas não coincidem!";
        }
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setIsSubmitting(true);
        try {
            await profileService.changePassword({
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
                refreshToken: getRefreshToken() ?? undefined,
            });
            toast.success("Senha alterada com sucesso!");
            setValues(INITIAL_VALUES);
        } catch (error: unknown) {
            const tooManyAttempts = getTooManyAttemptsMessage(error);
            notifyError(
                tooManyAttempts ??
                    getApiErrorMessage(error, "Não foi possível alterar a senha. Tente novamente.", CHANGE_PASSWORD_KNOWN_ERRORS)
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return { values, errors, isSubmitting, handleChange, handleSubmit };
}
