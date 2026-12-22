import Input from "@/components/ui/Input";
import Button from '@/components/ui/Button';
import { useForgotPassword } from "@/hooks/useForgotPassword";

// Icons
import emailIcon from "@/features/auth/assets/emailIcon.svg";
import passwordIcon from "@/features/auth/assets/passwordIcon.svg";

export default function ForgotForm(){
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
        handleSubmit
    } = useForgotPassword();

    return(
        <form onSubmit={handleSubmit} className="flex flex-col gap-(--space-form-gap) mt-5">
            {step === 0 && (
                <>
                    <Input name="email" label="Endereço de e-mail" type="email" value={formData.email} onChange={handleChange} placeholder="Digite seu email" icon={emailIcon} error={errors.email}/>
                    <Input name="confirmarEmail" label="Confirmar endereço de e-mail" type="email" value={formData.confirmarEmail} onChange={handleChange} placeholder="Digite novamente seu email" icon={emailIcon} error={errors.confirmarEmail}/>
                    <Button type="submit" size='md' disabled={isLoading}>{isLoading ? "Enviando..." : "Enviar"}</Button>
                </>
            )}

            {step === 1 && (
                <>
                    <Input name="token" label="Cole o código recebido por e-mail" type="text" value={formData.token} onChange={handleChange} placeholder="Cole aqui o código enviado para seu e-mail" error={errors.token}/>
                    <Button type="button" size='md' onClick={(e) => {
                        e.preventDefault();
                        setStep(0);
                    }}>
                        Voltar
                    </Button>
                    <Button type="submit" size='md'>Continuar</Button>
                </>
            )}

            {step === 2 && (
                <>
                    <Input name="senha" label="Senha" type={showPassword ? "text" : "password"} value={formData.senha} onChange={handleChange} placeholder="Digite sua nova senha" icon={passwordIcon} showPassword={showPassword} onTogglePassword={() => setShowPassword(!showPassword)} error={errors.senha} />
                    <Input name="confirmarSenha" label="Repita sua senha" type={showConfirmPassword ? "text" : "password"} value={formData.confirmarSenha} onChange={handleChange} placeholder="Repita sua nova senha" icon={passwordIcon} showPassword={showConfirmPassword} onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)} error={errors.confirmarSenha} />
                    <Button type="button" size='md' onClick={(e) => {
                        e.preventDefault();
                        setStep(1);
                    }}>
                        Voltar
                    </Button>
                    <Button type="submit" size='md' disabled={isLoading}>{isLoading ? "Redefinindo..." : "Redefinir senha"}</Button>
                </>
            )}
        </form>
    );

}
