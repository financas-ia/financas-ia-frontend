import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import axios from 'axios';
import { getApiErrorMessage, getTooManyAttemptsMessage } from '@/lib/apiError';
import { clearSession } from '@/lib/auth';
import { isValidEmail, isValidPassword, PASSWORD_RULE_HINT } from '@/lib/validators';
import { toast } from 'react-toastify';
import { notifyError } from '@/lib/notify';

/** Mensagem que o backend devolve para código errado, vencido ou esgotado. */
const INVALID_CODE_MESSAGE = 'Invalid or expired password recovery code';
const CODE_LENGTH = 6;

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
        const {name} = e.target;
        const value = name === 'token'
            ? e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH)
            : e.target.value;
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

                // Um pedido novo invalida o código anterior.
                setFormData(prev => ({...prev, token: ''}));
                setErrors({});
                toast.success('Se a conta existir, enviamos um código para o e-mail informado.');
                setStep(1);

            } catch (error: unknown) {
                console.error("Erro ao solicitar recuperação de senha:", error);
                notifyError(getTooManyAttemptsMessage(error) ?? getApiErrorMessage(error, "Erro ao solicitar recuperação de senha"));
            } finally {
                setIsLoading(false);
            }

            return;
        }

        if (step === 1) {
            if (formData.token.length !== CODE_LENGTH) {
                setErrors(prev => ({...prev, token: 'Informe os 6 dígitos do código.'}));
                return;
            }

            setStep(2);
            return;
        }

        if (!isValidPassword(formData.senha)) {
            setErrors(prev => ({...prev, senha: PASSWORD_RULE_HINT}));
            return;
        }

        if (formData.senha !== formData.confirmarSenha) {
            setErrors(prev => ({...prev, confirmarSenha: 'As senhas não coincidem!'}));
            return;
        }

        try {
            setIsLoading(true);

            await authService.resetPassword({
                email: formData.email,
                code: formData.token,
                newPassword: formData.senha,
            });
            clearSession();

            toast.success('Senha redefinida com sucesso!');
            navigate('/login');

        } catch (error: unknown) {
            console.error("Erro ao redefinir senha:", error);
            if (axios.isAxiosError<{ message?: string }>(error) && error.response?.data?.message === INVALID_CODE_MESSAGE) {
                // O código só é conferido no envio final: volta para a etapa dele.
                setErrors({ token: 'Código inválido ou expirado. Confira o e-mail ou volte e peça outro.' });
                setStep(1);
            } else if (axios.isAxiosError(error) && error.response?.status === 429) {
                notifyError('Muitas tentativas, tente novamente mais tarde.');
            } else {
                notifyError(getApiErrorMessage(error, "Erro ao redefinir senha"));
            }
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
