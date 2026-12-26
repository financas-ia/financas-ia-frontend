import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";

import AuthHeader from "@/features/auth/components/ui/AuthHeader";
import AuthButton from "@/features/auth/components/ui/AuthButton";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage, getTooManyAttemptsMessage } from "@/lib/apiError";

/** Espera entre reenvios, para não esgotar o limite de tentativas do backend. */
const RESEND_COOLDOWN_SECONDS = 60;

/** Tela pós-cadastro: a conta existe, mas só entra depois de abrir o link enviado por e-mail. */
export default function CheckEmail({ email }: { email: string }) {
    const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
    const [isResending, setIsResending] = useState(false);

    useEffect(() => {
        if (secondsLeft === 0) return;
        const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
        return () => clearTimeout(timer);
    }, [secondsLeft]);

    const handleResend = async () => {
        setIsResending(true);
        try {
            await authService.resendVerification(email);
            setSecondsLeft(RESEND_COOLDOWN_SECONDS);
            toast.success("Enviamos um novo link de confirmação.");
        } catch (error: unknown) {
            notifyError(getTooManyAttemptsMessage(error) ?? getApiErrorMessage(error, "Não foi possível reenviar o e-mail. Tente novamente."));
        } finally {
            setIsResending(false);
        }
    };

    return (
        <>
            <div className="mt-8 flex size-14 items-center justify-center rounded-full bg-(--color-primary-soft)">
                <MailCheck size={28} className="text-(--color-primary)" aria-hidden />
            </div>
            <div className="mt-5">
                <AuthHeader
                    title="Confirme seu e-mail"
                    subtitle={
                        <>
                            Enviamos um link para <strong className="font-semibold break-all text-(--color-dark)">{email}</strong>.
                            Abra-o para ativar sua conta. O link vale por 24 horas.
                        </>
                    }
                />
            </div>
            <p className="mt-4 text-sm text-(--color-muted)">Não chegou? Confira a caixa de spam antes de pedir outro.</p>

            <div className="mt-6 flex flex-col gap-4">
                <AuthButton type="button" variant="primary" loading={isResending} disabled={secondsLeft > 0} onClick={handleResend}>
                    {secondsLeft > 0 ? `Reenviar em ${secondsLeft}s` : "Reenviar e-mail"}
                </AuthButton>
                <Link
                    to="/login"
                    className="text-center text-sm font-medium text-(--color-primary) hover:text-(--color-primary-hover) hover:underline underline-offset-4"
                >
                    Já confirmei, quero entrar
                </Link>
            </div>
        </>
    );
}
