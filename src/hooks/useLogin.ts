import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { saveSession } from '@/lib/auth';
import { toast } from 'react-toastify';

export function useLogin(){
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    const [formData, setFormData] = useState({
        email: '',
        senha: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        try{
            setIsLoading(true);

            const response = await authService.login({
                email: formData.email,
                password: formData.senha
            });

            saveSession(response.token, response.user);
            toast.success('Login realizado com sucesso!')
            navigate('/dashboard');

        } catch (error: any) {
            console.error("Erro no login:", error);
            const errorMessage = error.response?.data?.message || "E-mail ou senha incorretos";
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        showPassword,
        setShowPassword,
        formData,
        handleChange,
        handleSubmit
    }


}