import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { saveSession, saveTokens, getUserIdFromToken, clearSession } from '@/lib/auth';
import { getApiErrorMessage } from '@/lib/apiError';
import { isValidEmail } from '@/lib/validators';
import { toast } from 'react-toastify';

export function useLogin(){
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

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

            const response = await authService.login({
                email: formData.email,
                password: formData.senha
            });

            // O login não devolve dados do usuário — só os tokens. Salva-os
            // primeiro para que a chamada seguinte (GET /users/{uid}) já
            // saia autenticada com o token novo.
            saveTokens(response.accessToken, response.refreshToken);

            try {
                const userId = getUserIdFromToken(response.accessToken);
                if (!userId) {
                    throw new Error('Token de acesso sem a claim uid.');
                }
                const userDetails = await authService.getUserById(userId);

                saveSession(response.accessToken, response.refreshToken, {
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

            toast.success('Login realizado com sucesso!')
            navigate('/dashboard');

        } catch (error: unknown) {
            console.error("Erro no login:", error);
            toast.error(getApiErrorMessage(error, "E-mail ou senha incorretos"));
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
        handleChange,
        handleSubmit
    }


}
