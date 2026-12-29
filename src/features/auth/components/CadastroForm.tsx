import { useEffect, useRef, useState } from "react";
import { User, Mail, Phone, IdCard, Calendar, Lock, ArrowRight, Check } from "lucide-react";

import AuthHeader from "@/features/auth/components/ui/AuthHeader";
import AuthStepper from "@/features/auth/components/ui/AuthStepper";
import AuthField from "@/features/auth/components/ui/AuthField";
import AuthButton from "@/features/auth/components/ui/AuthButton";
import PasswordStrength from "@/features/auth/components/ui/PasswordStrength";
import ProfilePhotoField from "@/features/auth/components/ui/ProfilePhotoField";
import DatePicker from "@/components/ui/DatePicker";
import { todayIso } from "@/lib/dates";
import { useCadastro } from "@/hooks/useCadastro";

const STEP_HEADERS = [
    { title: "Crie sua conta", subtitle: "É gratuito e leva poucos minutos." },
    { title: "Proteja sua conta", subtitle: "Defina sua senha e complete seu perfil." },
];

export default function CadastroForm() {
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
    } = useCadastro();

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

    const header = STEP_HEADERS[step];
    const senhasCoincidem = Boolean(formData.confirmarSenha) && formData.senha === formData.confirmarSenha;

    return (
        <>
            <div className="mt-8">
                <AuthStepper steps={["Dados pessoais", "Segurança"]} current={step} label="Progresso do cadastro" />
            </div>
            <div className="mt-5">
                <AuthHeader title={header.title} subtitle={header.subtitle} stepKey={step} />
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
                {step === 0 ? (
                    <>
                        <AuthField
                            ref={firstFieldRef}
                            name="nome"
                            label="Nome"
                            type="text"
                            icon={User}
                            autoComplete="name"
                            value={formData.nome}
                            onChange={handleChange}
                            placeholder="Digite seu nome"
                            error={errors.nome}
                        />
                        <AuthField
                            name="cpf"
                            label="CPF"
                            type="text"
                            icon={IdCard}
                            inputMode="numeric"
                            value={formData.cpf}
                            onChange={handleChange}
                            placeholder="Digite seu CPF"
                            error={errors.cpf}
                        />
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
                            name="telefone"
                            label="Telefone"
                            type="text"
                            icon={Phone}
                            autoComplete="tel"
                            inputMode="tel"
                            value={formData.telefone}
                            onChange={handleChange}
                            placeholder="Digite seu telefone"
                            error={errors.telefone}
                        />
                        <AuthButton
                            type="submit"
                            variant="primary"
                            icon={<ArrowRight size={18} className="transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />}
                        >
                            Continuar
                        </AuthButton>
                    </>
                ) : (
                    <>
                        <div>
                            <AuthField
                                ref={firstFieldRef}
                                name="senha"
                                label="Senha"
                                type={showPassword ? "text" : "password"}
                                icon={Lock}
                                autoComplete="new-password"
                                value={formData.senha}
                                onChange={handleChange}
                                placeholder="Digite sua senha"
                                showPassword={showPassword}
                                onTogglePassword={() => setShowPassword(!showPassword)}
                                error={errors.senha}
                            />
                            <PasswordStrength password={formData.senha} />
                        </div>
                        <AuthField
                            name="confirmarSenha"
                            label="Confirmar senha"
                            type={showConfirmPassword ? "text" : "password"}
                            icon={Lock}
                            autoComplete="new-password"
                            value={formData.confirmarSenha}
                            onChange={handleChange}
                            placeholder="Confirme sua senha"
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
                        <DatePicker
                            id="dataNascimento"
                            label="Data de nascimento"
                            icon={Calendar}
                            max={todayIso()}
                            startWithYears
                            value={formData.dataNascimento}
                            onChange={(value) =>
                                handleChange({
                                    target: { name: "dataNascimento", value },
                                } as React.ChangeEvent<HTMLInputElement>)
                            }
                            error={errors.dataNascimento}
                            wrapperClassName="flex flex-col gap-1.5"
                        />
                        <ProfilePhotoField name="fotoPerfil" file={formData.fotoPerfil} onChange={handleChange} />
                        <div className="flex gap-3 pt-1">
                            <AuthButton
                                type="button"
                                variant="ghost"
                                onClick={() => setStep(0)}
                            >
                                Voltar
                            </AuthButton>
                            <AuthButton
                                type="submit"
                                variant="primary"
                                className="flex-1"
                                loading={isLoading}
                            >
                                {isLoading ? "Cadastrando…" : "Criar conta"}
                            </AuthButton>
                        </div>
                    </>
                )}
            </form>
        </>
    );
}
