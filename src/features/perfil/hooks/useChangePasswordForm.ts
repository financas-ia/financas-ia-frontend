import { useState } from "react";
import { toast } from "react-toastify";
import { profileService } from "@/features/perfil/services/profile.service";
import { getApiErrorMessage } from "@/lib/apiError";
import { getRefreshToken } from "@/lib/auth";
import { isValidPassword } from "@/lib/validators";

export interface ChangePasswordFormValues {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
}

const INITIAL_VALUES: ChangePasswordFormValues = { currentPassword: "", newPassword: "", confirmNewPassword: "" };

/** Mensagem que o backend devolve em inglês quando a senha atual está incorreta, traduzida. */
const CHANGE_PASSWORD_KNOWN_ERRORS: Record<string, string> = {
    "Invalid current password": "Senha atual incorreta.",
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
            nextErrors.newPassword = "A senha deve ter de 8 a 72 caracteres, com letras e números.";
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
            toast.error(getApiErrorMessage(error, "Não foi possível alterar a senha. Tente novamente.", CHANGE_PASSWORD_KNOWN_ERRORS));
        } finally {
            setIsSubmitting(false);
        }
    };

    return { values, errors, isSubmitting, handleChange, handleSubmit };
}
