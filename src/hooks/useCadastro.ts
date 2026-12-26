import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { authService } from '@/services/auth.service';
import { getApiErrorMessage, getTooManyAttemptsMessage } from '@/lib/apiError';
import { isValidCpf } from '@/lib/cpf';
import { isValidEmail, isValidPhone, normalizePhone, isValidPassword, isValidBirthDate, PASSWORD_RULE_HINT } from '@/lib/validators';
import {toast} from 'react-toastify';
import { notifyError } from '@/lib/notify';
import { EMAIL_NOT_VERIFIED_MESSAGE } from '@/lib/apiError';

/** Mensagens que o backend devolve em inglês para conflitos de cadastro, traduzidas. */
const CADASTRO_KNOWN_ERRORS: Record<string, string> = {
    'CPF already used': 'Este CPF já está cadastrado.',
    'Email already used': 'Este e-mail já está cadastrado.',
    'CPF or email already used': 'CPF ou e-mail já cadastrado.',
};

interface SignupFollowUp {
    needsVerification: boolean;
    photoFailed: boolean;
}

/**
 * Passos seguintes à criação da conta. A conta já existe neste ponto, então
 * nenhuma falha aqui vira erro de cadastro. O login serve para saber se o
 * backend exige a confirmação do e-mail (403) e para enviar a foto.
 */
async function followUpSignup(userId: string, email: string, password: string, photo: File | null): Promise<SignupFollowUp> {
    const result: SignupFollowUp = { needsVerification: false, photoFailed: Boolean(photo) };
    try {
        const session = await authService.login({ email, password });
        if (session.kind !== 'session') return result;

        try {
            if (photo) {
                const payload = new FormData();
                payload.append('photo', photo);
                await authService.uploadFoto(userId, payload, session.accessToken);
                result.photoFailed = false;
            }
        } finally {
            // Sessão usada só aqui: o usuário ainda vai entrar pela tela de login.
            void authService.logout(session.refreshToken, session.accessToken).catch(() => {});
        }
    } catch (error: unknown) {
        result.needsVerification = axios.isAxiosError<{ message?: string }>(error)
            && error.response?.status === 403
            && error.response.data?.message === EMAIL_NOT_VERIFIED_MESSAGE;
    }
    return result;
}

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
            nextErrors.senha = PASSWORD_RULE_HINT;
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
                phoneNumber: normalizePhone(formData.telefone),
                cpf: formData.cpf,
                dateOfBirth: formData.dataNascimento,
                password: formData.senha,

            });

            const { needsVerification, photoFailed } = await followUpSignup(
                responseCadastro.id, formData.email, formData.senha, formData.fotoPerfil,
            );

            if (photoFailed) {
                toast.info('A foto não foi enviada. Você pode adicioná-la depois, na página Perfil.', { autoClose: 8000 });
            }
            if (needsVerification) {
                navigate('/confirme-email', { replace: true, state: { email: formData.email } });
            } else {
                toast.success('Cadastro realizado com sucesso! Faça login para continuar.');
                navigate('/login');
            }

        }catch (error: unknown){
            console.error("Erro no cadastro: ", error);
            notifyError(getTooManyAttemptsMessage(error) ?? getApiErrorMessage(error, "Não foi possível concluir o cadastro. Tente novamente.", CADASTRO_KNOWN_ERRORS));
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
