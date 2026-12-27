import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage, getTooManyAttemptsMessage } from "@/lib/apiError";
import { isValidEmail } from "@/lib/validators";

export type VerifyEmailStatus = "verifying" | "success" | "error" | "missing-token";

/** Mensagem que o backend devolve em inglês para um token inválido/expirado/já usado, traduzida. */
const VERIFY_EMAIL_KNOWN_ERRORS: Record<string, string> = {
    "Invalid or expired email verification token": "Este link de verificação é inválido ou já expirou.",
};

// O token só vale uma vez, e o efeito pode rodar duas (StrictMode): o pedido é compartilhado.
const verifications = new Map<string, Promise<void>>();

function verifyOnce(token: string): Promise<void> {
    let request = verifications.get(token);
    if (!request) {
        request = authService.verifyEmail(token);
        verifications.set(token, request);
        // Uma falha pode ser passageira: não fica guardada para a próxima visita.
        request.catch(() => setTimeout(() => verifications.delete(token), 0));
    }
    return request;
}

/**
 * Confirma o e-mail a partir do token na URL (`/verify-email?token=...`, enviado por
 * e-mail após o cadastro) e, se o link não for mais válido, oferece reenviar um novo.
 */
export function useVerifyEmail() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [status, setStatus] = useState<VerifyEmailStatus>(token ? "verifying" : "missing-token");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const [resendEmail, setResendEmail] = useState("");
    const [resendEmailError, setResendEmailError] = useState<string | undefined>(undefined);
    const [isResending, setIsResending] = useState(false);
    const [resendSent, setResendSent] = useState(false);

    useEffect(() => {
        if (!token) return;

        let cancelled = false;
        (async () => {
            try {
                await verifyOnce(token);
                if (!cancelled) setStatus("success");
            } catch (error: unknown) {
                if (cancelled) return;
                setErrorMessage(getApiErrorMessage(error, "Não foi possível confirmar seu e-mail. Tente novamente.", VERIFY_EMAIL_KNOWN_ERRORS));
                setStatus("error");
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [token]);

    const handleResendChange = (value: string) => {
        setResendEmail(value);
        if (resendEmailError) setResendEmailError(undefined);
    };

    const handleResendSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        if (!resendEmail) {
            setResendEmailError("Informe seu e-mail.");
            return;
        }
        if (!isValidEmail(resendEmail)) {
            setResendEmailError("Informe um e-mail válido.");
            return;
        }

        setIsResending(true);
        try {
            await authService.resendVerification(resendEmail);
            // Resposta é sempre a mesma exista ou não a conta — não dá (nem deve) pra confirmar se o e-mail existe.
            setResendSent(true);
        } catch (error: unknown) {
            setResendEmailError(getTooManyAttemptsMessage(error) ?? getApiErrorMessage(error, "Não foi possível reenviar o e-mail. Tente novamente."));
        } finally {
            setIsResending(false);
        }
    };

    return {
        status,
        errorMessage,
        resendEmail,
        resendEmailError,
        isResending,
        resendSent,
        handleResendChange,
        handleResendSubmit,
    };
}
