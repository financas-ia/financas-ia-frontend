import { useState, useSyncExternalStore, type FormEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { twoFactorService } from "@/features/perfil/services/twoFactor.service";
import { getApiErrorMessage, getTooManyAttemptsMessage } from "@/lib/apiError";
import { getTwoFactorStatus, setTwoFactorStatus, subscribeToTwoFactor } from "@/lib/twoFactor";

const ALREADY_ENABLED = "Two-factor authentication is already enabled";
const NOT_ENABLED = "Two-factor authentication is not enabled";

const KNOWN_ERRORS: Record<string, string> = {
    "Current password is incorrect": "Senha atual incorreta.",
    "Invalid or expired code": "Código inválido ou expirado. Volte e peça outro.",
};

function backendMessage(error: unknown): string | undefined {
    return axios.isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined;
}

/** Ativação (senha → código) e desativação (senha) do 2FA. */
export function useTwoFactor(userId: string) {
    const enabled = useSyncExternalStore(subscribeToTwoFactor, () => getTwoFactorStatus(userId));
    const [step, setStep] = useState<"password" | "code">("password");
    const [password, setPassword] = useState("");
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const reset = () => {
        setStep("password");
        setPassword("");
        setCode("");
        setError("");
    };

    const changePassword = (value: string) => {
        setPassword(value);
        setError("");
    };

    const changeCode = (value: string) => {
        setCode(value.replace(/\D/g, "").slice(0, 6));
        setError("");
    };

    const run = async (action: () => Promise<void>) => {
        setIsSubmitting(true);
        try {
            await action();
        } catch (failure: unknown) {
            const message = backendMessage(failure);
            if (message === ALREADY_ENABLED || message === NOT_ENABLED) {
                // Mudou em outro aparelho: acerta o estado local.
                setTwoFactorStatus(userId, message === ALREADY_ENABLED);
                reset();
                toast.info(
                    message === ALREADY_ENABLED
                        ? "A verificação em duas etapas já estava ativada."
                        : "A verificação em duas etapas já estava desativada."
                );
            } else {
                setError(
                    getTooManyAttemptsMessage(failure) ??
                        getApiErrorMessage(failure, "Não foi possível concluir. Tente novamente.", KNOWN_ERRORS)
                );
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const requestCode = async (event: FormEvent) => {
        event.preventDefault();
        if (!password) {
            setError("Informe sua senha atual.");
            return;
        }
        await run(async () => {
            await twoFactorService.requestEnable(password);
            setPassword("");
            setStep("code");
        });
    };

    const confirmCode = async (event: FormEvent) => {
        event.preventDefault();
        if (code.length !== 6) {
            setError("Informe os 6 dígitos do código.");
            return;
        }
        await run(async () => {
            await twoFactorService.confirmEnable(code);
            reset();
            setTwoFactorStatus(userId, true);
            toast.success("Verificação em duas etapas ativada!");
        });
    };

    const disable = async (event: FormEvent) => {
        event.preventDefault();
        if (!password) {
            setError("Informe sua senha atual.");
            return;
        }
        await run(async () => {
            await twoFactorService.disable(password);
            reset();
            setTwoFactorStatus(userId, false);
            toast.success("Verificação em duas etapas desativada.");
        });
    };

    return {
        enabled,
        step,
        password,
        code,
        error,
        isSubmitting,
        changePassword,
        changeCode,
        requestCode,
        confirmCode,
        disable,
        reset,
    };
}
