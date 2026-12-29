import { Link } from "react-router-dom";
import { Mail, Lock, ArrowRight, KeyRound } from "lucide-react";

import AuthHeader from "@/features/auth/components/ui/AuthHeader";
import AuthField from "@/features/auth/components/ui/AuthField";
import AuthButton from "@/features/auth/components/ui/AuthButton";
import { useLogin } from "@/hooks/useLogin";

export default function LoginForm() {
    const {
        isLoading,
        showPassword,
        setShowPassword,
        formData,
        errors,
        needsVerification,
        isResendingVerification,
        handleChange,
        handleSubmit,
        handleResendVerification,
        isAwaitingCode,
        code,
        handleCodeChange,
        handleCodeSubmit,
        cancelTwoFactor,
    } = useLogin();

    if (isAwaitingCode) {
        return (
            <>
                <AuthHeader
                    className="mt-8"
                    title="Confirme que é você"
                    subtitle={`Enviamos um código de 6 dígitos para ${formData.email}. Ele vale por 10 minutos.`}
                />
                <form noValidate onSubmit={handleCodeSubmit} className="mt-8 flex flex-col gap-5">
                    <AuthField
                        name="code"
                        label="Código de verificação"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        autoFocus
                        icon={KeyRound}
                        className="font-mono tracking-wider"
                        value={code}
                        onChange={handleCodeChange}
                        placeholder="000000"
                        error={errors.code}
                    />
                    <div className="flex gap-3">
                        <AuthButton type="button" variant="ghost" onClick={cancelTwoFactor}>
                            Voltar
                        </AuthButton>
                        <AuthButton type="submit" variant="primary" className="flex-1" loading={isLoading}>
                            {isLoading ? "Confirmando…" : "Confirmar"}
                        </AuthButton>
                    </div>
                </form>
            </>
        );
    }

    return (
        <>
            <AuthHeader
                className="mt-8"
                title="Bem-vindo de volta"
                subtitle="Entre com seu e-mail e senha para acessar o PredictIA."
            />
            <form noValidate onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
                <AuthField
                    name="email"
                    label="Endereço de e-mail"
                    type="email"
                    icon={Mail}
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Digite seu email"
                    error={errors.email}
                />
                <AuthField
                    name="senha"
                    label="Senha"
                    type={showPassword ? "text" : "password"}
                    icon={Lock}
                    autoComplete="current-password"
                    value={formData.senha}
                    onChange={handleChange}
                    placeholder="Digite sua senha"
                    showPassword={showPassword}
                    onTogglePassword={() => setShowPassword(!showPassword)}
                    error={errors.senha}
                    labelAction={
                        <Link
                            to="/recuperar-senha"
                            className="text-sm font-medium text-(--color-primary) hover:text-(--color-primary-hover) hover:underline underline-offset-4 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                        >
                            Esqueceu a senha?
                        </Link>
                    }
                />
                <AuthButton
                    type="submit"
                    variant="primary"
                    className="mt-1"
                    loading={isLoading}
                    icon={<ArrowRight size={18} className="transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />}
                >
                    {isLoading ? "Entrando…" : "Entrar"}
                </AuthButton>

                {needsVerification && (
                    <div className="rounded-(--radius-md) border border-(--color-border) bg-(--color-field) p-3 text-sm text-(--color-dark)">
                        <p>Confirme seu e-mail antes de entrar.</p>
                        <button
                            type="button"
                            onClick={handleResendVerification}
                            disabled={isResendingVerification}
                            className="mt-2 font-medium text-(--color-primary) hover:text-(--color-primary-hover) hover:underline underline-offset-4 disabled:opacity-60"
                        >
                            {isResendingVerification ? "Enviando…" : "Reenviar e-mail de confirmação"}
                        </button>
                    </div>
                )}
            </form>
        </>
    );
}
