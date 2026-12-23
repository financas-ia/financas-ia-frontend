import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { getApiErrorMessage } from '@/lib/apiError';
import { isValidEmail, isValidPassword } from '@/lib/validators';
import { toast } from 'react-toastify';

/** Mensagens que o backend devolve em inglês para a redefinição de senha, traduzidas. */
const RESET_PASSWORD_KNOWN_ERRORS: Record<string, string> = {
    'Invalid or expired password recovery token': 'Código inválido ou expirado. Solicite uma nova recuperação.',
    'Token has expired': 'Código expirado. Solicite uma nova recuperação.',
};

export function useForgotPassword(){
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [step, setStep] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [formData, setFormData] = useState({
        email: '',
        confirmarEmail: '',
        token: '',
        senha: '',
        confirmarSenha: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: value}));

        if (errors[name]) {
            setErrors(prev => {
                const rest = { ...prev };
                delete rest[name];
                return rest;
            });
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        if (step === 0) {
            const nextErrors: Record<string, string> = {};
            if (!formData.email) {
                nextErrors.email = 'Informe seu e-mail.';
            } else if (!isValidEmail(formData.email)) {
                nextErrors.email = 'Informe um e-mail válido.';
            }
            if (!formData.confirmarEmail) {
                nextErrors.confirmarEmail = 'Confirme seu e-mail.';
            } else if (!nextErrors.email && formData.email !== formData.confirmarEmail) {
                nextErrors.confirmarEmail = 'Os e-mails não coincidem!';
            }
            if (Object.keys(nextErrors).length > 0) {
                setErrors(nextErrors);
                return;
            }

            try {
                setIsLoading(true);

                await authService.requestPasswordRecovery({ email: formData.email });

                toast.success('Enviamos um e-mail com as instruções de recuperação!');
                setStep(1);

            } catch (error: unknown) {
                console.error("Erro ao solicitar recuperação de senha:", error);
                toast.error(getApiErrorMessage(error, "Erro ao solicitar recuperação de senha"));
            } finally {
                setIsLoading(false);
            }

            return;
        }

        if (step === 1) {
            if (!formData.token) {
                setErrors(prev => ({...prev, token: 'Informe o código recebido por e-mail.'}));
                return;
            }

            setStep(2);
            return;
        }

        if (!isValidPassword(formData.senha)) {
            setErrors(prev => ({...prev, senha: 'A senha deve ter de 8 a 72 caracteres, com letras e números.'}));
            return;
        }

        if (formData.senha !== formData.confirmarSenha) {
            setErrors(prev => ({...prev, confirmarSenha: 'As senhas não coincidem!'}));
            return;
        }

        try {
            setIsLoading(true);

            await authService.resetPassword(formData.token, { newPassword: formData.senha });

            toast.success('Senha redefinida com sucesso!');
            navigate('/login');

        } catch (error: unknown) {
            console.error("Erro ao redefinir senha:", error);
            toast.error(getApiErrorMessage(error, "Erro ao redefinir senha", RESET_PASSWORD_KNOWN_ERRORS));
        } finally {
            setIsLoading(false);
        }
    };

    return {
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
    };

}
