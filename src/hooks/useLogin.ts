import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { saveSession, saveTokens, getUserIdFromToken, clearSession } from '@/lib/auth';
import { EMAIL_NOT_VERIFIED_MESSAGE, getApiErrorMessage, getTooManyAttemptsMessage } from '@/lib/apiError';
import { isValidEmail } from '@/lib/validators';
import { setTwoFactorStatus } from '@/lib/twoFactor';
import type { AuthResponse } from '@/features/auth/types/auth';
import { toast } from 'react-toastify';
import { notifyError } from '@/lib/notify';


export function useLogin(){
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [needsVerification, setNeedsVerification] = useState(false);
    const [isResendingVerification, setIsResendingVerification] = useState(false);

    const [preAuthToken, setPreAuthToken] = useState<string | null>(null);
    const [code, setCode] = useState('');

    const [formData, setFormData] = useState({
        email: '',
        senha: ''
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
        if (needsVerification) setNeedsVerification(false);
    };

    const handleResendVerification = async () => {
        if (!formData.email || !isValidEmail(formData.email)) {
            notifyError('Informe um e-mail válido para reenviar a confirmação.');
            return;
        }

        setIsResendingVerification(true);
        try {
            await authService.resendVerification(formData.email);
            toast.success('Se a conta existir e ainda não estiver verificada, enviamos um novo link.');
        } catch (error: unknown) {
            notifyError(getTooManyAttemptsMessage(error) ?? getApiErrorMessage(error, 'Não foi possível reenviar o e-mail. Tente novamente.'));
        } finally {
            setIsResendingVerification(false);
        }
    };

    /** O login não devolve dados do usuário: salva os tokens e busca o restante com eles. */
    const startSession = async ({ accessToken, refreshToken }: AuthResponse, usedTwoFactor: boolean) => {
        saveTokens(accessToken, refreshToken);

        try {
            const userId = getUserIdFromToken(accessToken);
            if (!userId) {
                throw new Error('Token de acesso sem a claim uid.');
            }
            const userDetails = await authService.getUserById(userId);
            setTwoFactorStatus(userDetails.id, usedTwoFactor);

            saveSession(accessToken, refreshToken, {
                id: userDetails.id,
                name: userDetails.name,
                email: userDetails.email,
            });
        } catch (sessionError) {
            // Tokens válidos, mas não deu pra montar a sessão completa — não deixa
            // uma sessão pela metade (autenticado, sem dados de usuário).
            clearSession();
            throw sessionError;
        }

        toast.success('Login realizado com sucesso!');
        navigate('/dashboard');
    };

    const handleCodeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setCode(event.target.value.replace(/\D/g, '').slice(0, 6));
        setErrors({});
    };

    const cancelTwoFactor = () => {
        setPreAuthToken(null);
        setCode('');
        setErrors({});
    };

    const handleCodeSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!preAuthToken) return;
        if (code.length !== 6) {
            setErrors({ code: 'Informe os 6 dígitos do código.' });
            return;
        }

        try {
            setIsLoading(true);
            await startSession(await authService.verifyTwoFactor(code, preAuthToken), true);
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                setErrors({ code: 'Código inválido ou expirado. Volte e entre novamente para receber outro.' });
            } else {
                notifyError(getTooManyAttemptsMessage(error) ?? getApiErrorMessage(error, 'Não foi possível confirmar o código.'));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        const nextErrors: Record<string, string> = {};
        if (!formData.email) {
            nextErrors.email = 'Informe seu e-mail.';
        } else if (!isValidEmail(formData.email)) {
            nextErrors.email = 'Informe um e-mail válido.';
        }
        if (!formData.senha) nextErrors.senha = 'Informe sua senha.';
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        try{
            setIsLoading(true);
            setNeedsVerification(false);

            const response = await authService.login({
                email: formData.email,
                password: formData.senha
            });

            if (response.kind === 'twoFactor') {
                setPreAuthToken(response.preAuthToken);
                setCode('');
                setErrors({});
                return;
            }

            await startSession(response, false);

        } catch (error: unknown) {
            console.error("Erro no login:", error);

            if (axios.isAxiosError<{ message?: string }>(error) && error.response?.status === 403
                && error.response.data?.message === EMAIL_NOT_VERIFIED_MESSAGE) {
                setNeedsVerification(true);
                notifyError('Confirme seu e-mail antes de entrar.');
            } else {
                notifyError(getTooManyAttemptsMessage(error) ?? getApiErrorMessage(error, "E-mail ou senha incorretos"));
            }
        } finally {
            setIsLoading(false);
        }
    };

    return {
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
        isAwaitingCode: preAuthToken !== null,
        code,
        handleCodeChange,
        handleCodeSubmit,
        cancelTwoFactor,
    }


}
