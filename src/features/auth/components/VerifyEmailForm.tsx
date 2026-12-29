import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, Mail, XCircle } from "lucide-react";

import AuthHeader from "@/features/auth/components/ui/AuthHeader";
import AuthField from "@/features/auth/components/ui/AuthField";
import AuthButton from "@/features/auth/components/ui/AuthButton";
import { useVerifyEmail } from "@/features/auth/hooks/useVerifyEmail";

export default function VerifyEmailForm() {
    const {
        status,
        errorMessage,
        resendEmail,
        resendEmailError,
        isResending,
        resendSent,
        handleResendChange,
        handleResendSubmit,
    } = useVerifyEmail();

    if (status === "verifying") {
        return (
            <>
                <AuthHeader className="mt-8" title="Confirmando seu e-mail" subtitle="Só um instante…" />
                <div className="mt-8 flex justify-center">
                    <Loader2 size={32} className="animate-spin text-(--color-primary)" aria-hidden />
                </div>
            </>
        );
    }

    if (status === "success") {
        return (
            <>
                <AuthHeader
                    className="mt-8"
                    title="E-mail confirmado!"
                    subtitle="Sua conta já está verificada. Você já pode entrar normalmente."
                />
                <div className="mt-8 flex flex-col items-center gap-6">
                    <CheckCircle2 size={48} className="text-(--color-success-text)" aria-hidden />
                    <AuthButton
                        type="button"
                        variant="primary"
                        className="w-full"
                        onClick={() => {
                            window.location.href = "/login";
                        }}
                    >
                        Ir para o login
                    </AuthButton>
                </div>
            </>
        );
    }

    const title = status === "missing-token" ? "Link incompleto" : "Não foi possível confirmar";
    const subtitle =
        status === "missing-token"
            ? "Este link não traz um código de confirmação. Copie o link completo recebido por e-mail, ou solicite um novo abaixo."
            : errorMessage;

    return (
        <>
            <AuthHeader className="mt-8" title={title} subtitle={subtitle} />
            <div className="mt-6 flex justify-center">
                <XCircle size={40} className="text-(--color-danger-text)" aria-hidden />
            </div>

            {resendSent ? (
                <p className="mt-6 text-sm text-(--color-muted)">
                    Se houver uma conta não verificada com esse e-mail, enviamos um novo link de confirmação.
                </p>
            ) : (
                <form noValidate onSubmit={handleResendSubmit} className="mt-6 flex flex-col gap-5">
                    <AuthField
                        name="resendEmail"
                        label="Endereço de e-mail"
                        type="email"
                        icon={Mail}
                        autoComplete="email"
                        value={resendEmail}
                        onChange={(e) => handleResendChange(e.target.value)}
                        placeholder="Digite o e-mail da sua conta"
                        error={resendEmailError}
                    />
                    <AuthButton type="submit" variant="primary" loading={isResending}>
                        {isResending ? "Enviando…" : "Reenviar e-mail de confirmação"}
                    </AuthButton>
                </form>
            )}

            <p className="mt-6 text-center text-sm text-(--color-muted)">
                <Link
                    to="/login"
                    className="font-medium text-(--color-primary) hover:text-(--color-primary-hover) hover:underline underline-offset-4"
                >
                    Voltar para o login
                </Link>
            </p>
        </>
    );
}
