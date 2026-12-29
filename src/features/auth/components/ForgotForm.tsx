import { useEffect, useRef, useState } from "react";
import { Mail, Lock, KeyRound, Check } from "lucide-react";

import AuthHeader from "@/features/auth/components/ui/AuthHeader";
import AuthStepper from "@/features/auth/components/ui/AuthStepper";
import AuthField from "@/features/auth/components/ui/AuthField";
import AuthButton from "@/features/auth/components/ui/AuthButton";
import PasswordStrength from "@/features/auth/components/ui/PasswordStrength";
import { useForgotPassword } from "@/hooks/useForgotPassword";

export default function ForgotForm() {
    const {
        step,
        setStep,
        isLoading,
        showPassword,
        setShowPassword,
        showConfirmPassword,
        setShowConfirmPassword,
        formData,
        errors,
        handleChange,
        handleSubmit,
    } = useForgotPassword();

    const firstFieldRef = useRef<HTMLInputElement | null>(null);
    const [previousStep, setPreviousStep] = useState(step);
    const [isForward, setIsForward] = useState(true);

    if (step !== previousStep) {
        setIsForward(step > previousStep);
        setPreviousStep(step);
    }

    const isFirstRenderRef = useRef(true);
    useEffect(() => {
        if (isFirstRenderRef.current) {
            isFirstRenderRef.current = false;
            return;
        }
        firstFieldRef.current?.focus();
    }, [step]);

    const senhasCoincidem = Boolean(formData.confirmarSenha) && formData.senha === formData.confirmarSenha;

    const headerByStep = [
        { title: "Esqueceu a senha?", subtitle: "Informe seu e-mail e enviaremos um código para redefinir sua senha." },
        {
            title: "Verifique seu e-mail",
            subtitle: (
                <>
                    Se houver uma conta para <strong className="font-semibold text-(--color-dark)">{formData.email}</strong>,
                    você receberá um código de 6 dígitos, válido por 10 minutos.
                </>
            ),
        },
        { title: "Crie uma nova senha", subtitle: "Atenda a todos os critérios abaixo do campo." },
    ][step];

    return (
        <>
            <div className="mt-8">
                <AuthStepper steps={["E-mail", "Código", "Nova senha"]} current={step} label="Progresso da recuperação de senha" />
            </div>
            <div className="mt-5">
                <AuthHeader title={headerByStep.title} subtitle={headerByStep.subtitle} stepKey={step} />
            </div>
            <form noValidate
                key={step}
                onSubmit={handleSubmit}
                className={`mt-8 flex flex-col gap-5 ${
                    isForward
                        ? "animate-[step-in-forward_400ms_var(--ease-out-expo)_both]"
                        : "animate-[step-in-back_400ms_var(--ease-out-expo)_both]"
                }`}
            >
                {step === 0 && (
                    <>
                        <AuthField
                            ref={firstFieldRef}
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
                            name="confirmarEmail"
                            label="Confirmar endereço de e-mail"
                            type="email"
                            icon={Mail}
                            autoComplete="email"
                            value={formData.confirmarEmail}
                            onChange={handleChange}
                            placeholder="Digite novamente seu email"
                            error={errors.confirmarEmail}
                        />
                        <AuthButton type="submit" variant="primary" loading={isLoading}>
                            {isLoading ? "Enviando…" : "Enviar código"}
                        </AuthButton>
                    </>
                )}

                {step === 1 && (
                    <>
                        <AuthField
                            ref={firstFieldRef}
                            name="token"
                            label="Código recebido por e-mail"
                            type="text"
                            icon={KeyRound}
                            inputMode="numeric"
                            maxLength={6}
                            autoComplete="one-time-code"
                            spellCheck={false}
                            className="font-mono tracking-wider"
                            value={formData.token}
                            onChange={handleChange}
                            placeholder="000000"
                            error={errors.token}
                        />
                        <div className="flex gap-3 pt-1">
                            <AuthButton type="button" variant="ghost" onClick={() => setStep(0)}>
                                Voltar
                            </AuthButton>
                            <AuthButton type="submit" variant="primary" className="flex-1">
                                Continuar
                            </AuthButton>
                        </div>
                    </>
                )}

                {step === 2 && (
                    <>
                        <div>
                            <AuthField
                                ref={firstFieldRef}
                                name="senha"
                                label="Nova senha"
                                type={showPassword ? "text" : "password"}
                                icon={Lock}
                                autoComplete="new-password"
                                value={formData.senha}
                                onChange={handleChange}
                                placeholder="Digite sua nova senha"
                                showPassword={showPassword}
                                onTogglePassword={() => setShowPassword(!showPassword)}
                                error={errors.senha}
                            />
                            <PasswordStrength password={formData.senha} />
                        </div>
                        <AuthField
                            name="confirmarSenha"
                            label="Repita sua senha"
                            type={showConfirmPassword ? "text" : "password"}
                            icon={Lock}
                            autoComplete="new-password"
                            value={formData.confirmarSenha}
                            onChange={handleChange}
                            placeholder="Repita sua nova senha"
                            showPassword={showConfirmPassword}
                            onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
                            error={errors.confirmarSenha}
                            trailing={
                                senhasCoincidem ? (
                                    <>
                                        <Check size={18} className="text-(--color-success-text)" aria-hidden />
                                        <span className="sr-only">Senhas coincidem</span>
                                    </>
                                ) : undefined
                            }
                        />
                        <div className="flex gap-3 pt-1">
                            <AuthButton type="button" variant="ghost" onClick={() => setStep(1)}>
                                Voltar
                            </AuthButton>
                            <AuthButton type="submit" variant="primary" className="flex-1" loading={isLoading}>
                                {isLoading ? "Redefinindo…" : "Redefinir senha"}
                            </AuthButton>
                        </div>
                    </>
                )}
            </form>
        </>
    );
}
