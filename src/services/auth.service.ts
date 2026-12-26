import { api } from "@/services/api";
import type {CadastroPayload, LoginPayload, AuthResponse, LoginResult} from "@/features/auth/types/auth";

export interface UserResponse {
    id: string;
    name: string;
    email: string;
}

/** Forma real da resposta de `/auth/login` e `/auth/refresh-token` (o JSON usa "acessToken", com esse erro de grafia). */
interface RawAuthResponse {
    acessToken: string;
    refreshToken: string;
}

function mapAuthResponse(raw: RawAuthResponse): AuthResponse {
    return { accessToken: raw.acessToken, refreshToken: raw.refreshToken };
}

export const authService = {

    cadastro: async(payload: CadastroPayload): Promise<UserResponse> => {
        const response = await api.post<UserResponse>('/users', payload);
        return response.data;
    },

    login: async(payload: LoginPayload): Promise<LoginResult> => {
        // Com 2FA ativo a resposta é `{ code }`: um token de pré-autenticação, não o código do e-mail.
        const response = await api.post<RawAuthResponse | { code: string }>('/auth/login', payload);
        const data = response.data;
        if ('code' in data) return { kind: 'twoFactor', preAuthToken: data.code };
        return { kind: 'session', ...mapAuthResponse(data) };
    },

    /** Segundo passo do login com 2FA: o código recebido por e-mail, autenticado pelo token de pré-autenticação. */
    verifyTwoFactor: async(code: string, preAuthToken: string): Promise<AuthResponse> => {
        const response = await api.post<RawAuthResponse>('/auth/verify-2fa', { code }, {
            headers: { Authorization: `Bearer ${preAuthToken}` },
        });
        return mapAuthResponse(response.data);
    },

    /** Renova o token de acesso a partir do refresh token salvo (rotacionado a cada uso). */
    refreshToken: async(refreshToken: string): Promise<AuthResponse> => {
        const response = await api.post<RawAuthResponse>('/auth/refresh-token', { refreshToken });
        return mapAuthResponse(response.data);
    },

    /** Revoga a sessão (refresh token) deste dispositivo no servidor. */
    logout: async(refreshToken: string, accessToken?: string): Promise<void> => {
        await api.post('/auth/logout', { refreshToken }, accessToken
            ? { headers: { Authorization: `Bearer ${accessToken}` } }
            : undefined);
    },

    /** Dados completos do usuário autenticado (nome, e-mail, etc.) — o login não os devolve. */
    getUserById: async(id: string): Promise<UserResponse> => {
        const response = await api.get<UserResponse>(`/users/${id}`);
        return response.data;
    },

    uploadFoto: async(idUsuario: string, payloadFoto: FormData, tokenJwt: string) => {
        const response = await api.patch(`/users/${idUsuario}/photo`, payloadFoto, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${tokenJwt}`
            }
        });

        return response.data;
    },

    requestPasswordRecovery: async(payload: { email: string }): Promise<void> => {
        await api.post('/auth/request-password-recovery', payload);
    },

    /** Redefine a senha com o código de 6 dígitos recebido por e-mail. */
    resetPassword: async(payload: { email: string; code: string; newPassword: string }): Promise<void> => {
        await api.post('/auth/reset-password', payload);
    },

    /** Confirma o token enviado por e-mail após o cadastro (issue #158, atrás da flag `EMAIL_VERIFICATION_ENABLED`). */
    verifyEmail: async(token: string): Promise<void> => {
        await api.post('/auth/verify-email', { token });
    },

    /** Pública, com limite de tentativas; resposta igual exista ou não a conta (não revela e-mails cadastrados). */
    resendVerification: async(email: string): Promise<void> => {
        await api.post('/auth/resend-verification', { email });
    }

}
