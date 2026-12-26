import { useState } from "react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";
import { profileService } from "@/features/perfil/services/profile.service";
import { getApiErrorMessage } from "@/lib/apiError";
import { updateStoredUser } from "@/lib/auth";
import { isValidPhone, isValidBirthDate, normalizePhone } from "@/lib/validators";
import type { ProfileUser } from "@/features/perfil/types/profile";

export interface ProfileFormValues {
    name: string;
    phoneNumber: string;
    dateOfBirth: string;
    foto: File | null;
}

const FIELD_ORDER: (keyof Omit<ProfileFormValues, "foto">)[] = ["name", "phoneNumber", "dateOfBirth"];

function buildValues(profile: ProfileUser): ProfileFormValues {
    return { name: profile.name, phoneNumber: profile.phoneNumber, dateOfBirth: profile.dateOfBirth, foto: null };
}

/**
 * Dados pessoais editáveis do perfil (nome, telefone, data de nascimento e foto).
 *
 * `profile` só existe quando a tela já terminou de carregar (ver `PerfilPage`),
 * então o estado inicial é lido dele uma única vez, no mount — sem precisar de
 * um efeito para sincronizar depois.
 */
export function useProfileForm(profile: ProfileUser, onSaved: (profile: ProfileUser) => void) {
    const [values, setValues] = useState<ProfileFormValues>(() => buildValues(profile));
    const [errors, setErrors] = useState<Partial<Record<keyof ProfileFormValues, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateField = (field: keyof Omit<ProfileFormValues, "foto">, vals: ProfileFormValues): string | undefined => {
        switch (field) {
            case "name":
                if (!vals.name.trim()) return "Informe seu nome.";
                if (vals.name.trim().length > 120) return "O nome deve ter no máximo 120 caracteres.";
                return undefined;
            case "phoneNumber":
                if (!vals.phoneNumber) return "Informe seu telefone.";
                if (!isValidPhone(vals.phoneNumber)) return "Informe um telefone válido (DDD + número).";
                return undefined;
            case "dateOfBirth":
                if (!vals.dateOfBirth) return "Informe sua data de nascimento.";
                if (!isValidBirthDate(vals.dateOfBirth)) return "Informe uma data de nascimento válida.";
                return undefined;
            default:
                return undefined;
        }
    };

    const handleChange = (field: keyof ProfileFormValues, value: string | File | null) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    const handleBlur = (field: keyof Omit<ProfileFormValues, "foto">) => {
        const message = validateField(field, values);
        setErrors((prev) => {
            const next = { ...prev };
            if (message) next[field] = message;
            else delete next[field];
            return next;
        });
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        const nextErrors: Partial<Record<keyof ProfileFormValues, string>> = {};
        FIELD_ORDER.forEach((field) => {
            const message = validateField(field, values);
            if (message) nextErrors[field] = message;
        });
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setIsSubmitting(true);
        try {
            const updated = await profileService.update(profile.id, {
                name: values.name.trim(),
                phoneNumber: normalizePhone(values.phoneNumber),
                dateOfBirth: values.dateOfBirth,
            });

            if (values.foto) {
                await profileService.uploadPhoto(profile.id, values.foto);
            }

            updateStoredUser({ id: updated.id, name: updated.name, email: updated.email });
            setValues((prev) => ({ ...prev, foto: null }));
            toast.success("Perfil atualizado com sucesso!");
            onSaved(updated);
        } catch (error: unknown) {
            notifyError(getApiErrorMessage(error, "Não foi possível atualizar o perfil. Tente novamente."));
        } finally {
            setIsSubmitting(false);
        }
    };

    return { values, errors, isSubmitting, handleChange, handleBlur, handleSubmit };
}
