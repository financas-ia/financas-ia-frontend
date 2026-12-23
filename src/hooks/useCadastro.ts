import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { getApiErrorMessage } from '@/lib/apiError';
import { isValidCpf } from '@/lib/cpf';
import { isValidEmail, isValidPhone, isValidPassword, isValidBirthDate } from '@/lib/validators';
import {toast} from 'react-toastify';

/** Mensagens que o backend devolve em inglês para conflitos de cadastro, traduzidas. */
const CADASTRO_KNOWN_ERRORS: Record<string, string> = {
    'CPF already used': 'Este CPF já está cadastrado.',
    'Email already used': 'Este e-mail já está cadastrado.',
    'CPF or email already used': 'CPF ou e-mail já cadastrado.',
};

export function useCadastro(){
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [step, setStep] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [formData, setFormData] = useState({
        nome: '',
        email: '',
        telefone: '',
        cpf: '',
        dataNascimento: '',
        senha: '',
        confirmarSenha: '',
        fotoPerfil: null as File | null

    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value, type, files} = e.target;
        setFormData(prev => ({...prev, [name]: type === 'file' && files ? files[0] : value}));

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

        if (step === 0){
            const nextErrors: Record<string, string> = {};
            if (!formData.nome.trim()) {
                nextErrors.nome = 'Informe seu nome.';
            } else if (formData.nome.trim().length > 120) {
                nextErrors.nome = 'O nome deve ter no máximo 120 caracteres.';
            }
            if (!formData.email) {
                nextErrors.email = 'Informe seu e-mail.';
            } else if (!isValidEmail(formData.email)) {
                nextErrors.email = 'Informe um e-mail válido.';
            }
            if (!formData.telefone) {
                nextErrors.telefone = 'Informe seu telefone.';
            } else if (!isValidPhone(formData.telefone)) {
                nextErrors.telefone = 'Informe um telefone válido (DDD + número).';
            }
            if (!formData.cpf) {
                nextErrors.cpf = 'Informe seu CPF.';
            } else if (!isValidCpf(formData.cpf)) {
                nextErrors.cpf = 'Informe um CPF válido.';
            }
            if (Object.keys(nextErrors).length > 0) {
                setErrors(nextErrors);
                return;
            }

            setStep(1);
            return;
        }

        const nextErrors: Record<string, string> = {};
        if (!formData.dataNascimento) {
            nextErrors.dataNascimento = 'Informe sua data de nascimento.';
        } else if (!isValidBirthDate(formData.dataNascimento)) {
            nextErrors.dataNascimento = 'Informe uma data de nascimento válida.';
        }
        if (!formData.senha) {
            nextErrors.senha = 'Informe uma senha.';
        } else if (!isValidPassword(formData.senha)) {
            nextErrors.senha = 'A senha deve ter de 8 a 72 caracteres, com letras e números.';
        }
        if (!formData.confirmarSenha) {
            nextErrors.confirmarSenha = 'Confirme sua senha.';
        } else if (!nextErrors.senha && formData.senha !== formData.confirmarSenha) {
            nextErrors.confirmarSenha = 'As senhas não coincidem!';
        }
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        try {
            setIsLoading(true);

            const responseCadastro = await authService.cadastro({
                name: formData.nome,
                email: formData.email,
                phoneNumber: formData.telefone,
                cpf: formData.cpf,
                dateOfBirth: formData.dataNascimento,
                password: formData.senha,

            });

            const idUsuario = responseCadastro.id;

            if(formData.fotoPerfil && idUsuario){

                const responseLogin = await authService.login({
                    email: formData.email,
                    password: formData.senha
                });

                const tokenJwt = responseLogin.accessToken;

                const fotoPayload = new FormData();
                fotoPayload.append("photo", formData.fotoPerfil);

                await authService.uploadFoto(idUsuario, fotoPayload, tokenJwt);

            }

            toast.success('Cadastro realizado com sucesso! Faça login para continuar.');
            navigate('/login');

        }catch (error: unknown){
            console.error("Erro no cadastro: ", error);
            toast.error(getApiErrorMessage(error, "Não foi possível concluir o cadastro. Tente novamente.", CADASTRO_KNOWN_ERRORS));
        }finally{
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
        setFormData,
        errors,
        handleChange,
        handleSubmit
    };

}
