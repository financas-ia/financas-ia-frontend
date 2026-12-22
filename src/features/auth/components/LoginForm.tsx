// Components
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useLogin } from "@/hooks/useLogin";
// Icons
import emailIcon from "@/features/auth/assets/emailIcon.svg";
import passwordIcon from "@/features/auth/assets/passwordIcon.svg";
import googleIcon from "@/features/auth/assets/googleIcon.svg";


const handleGoogleLogin = () => {
    alert("Login com Google!");
};

export default function LoginForm() {

    const {
        isLoading,
        showPassword,
        setShowPassword,
        formData,
        errors,
        handleChange,
        handleSubmit
    } = useLogin();

    return (
        <form onSubmit= {handleSubmit} className="flex flex-col gap-(--space-form-gap) mt-5">
            <Input name="email" label="Endereço de e-mail" type="email" value={formData.email} onChange={handleChange} placeholder="Digite seu email" icon={emailIcon} error={errors.email} />
            <Input name="senha" label="Senha" type={showPassword ? "text" : "password"} value={formData.senha} onChange={handleChange} placeholder="Digite sua senha" icon={passwordIcon} showPassword={showPassword} onTogglePassword={() => setShowPassword(!showPassword)} error={errors.senha} />
            <Button size='md' disabled={isLoading}>{isLoading ? "Entrando..." : "Entrar"}</Button>
            <Button type="button" size='md' icon={googleIcon} onClick={handleGoogleLogin}>
                Acessar com o Google
            </Button>
        </form>
    );
}