import { api } from "@/services/api";
import type {CadastroPayload, LoginPayload, AuthResponse} from "@/features/auth/types/auth";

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

    login: async(payload: LoginPayload): Promise<AuthResponse> => {
        const response = await api.post<RawAuthResponse>('/auth/login', payload);
        return mapAuthResponse(response.data);
    },

    /** Renova o token de acesso a partir do refresh token salvo (rotacionado a cada uso). */
    refreshToken: async(refreshToken: string): Promise<AuthResponse> => {
        const response = await api.post<RawAuthResponse>('/auth/refresh-token', { refreshToken });
        return mapAuthResponse(response.data);
    },

    /** Revoga a sessão (refresh token) deste dispositivo no servidor. */
    logout: async(refreshToken: string): Promise<void> => {
        await api.post('/auth/logout', { refreshToken });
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

    resetPassword: async(token: string, payload: { newPassword: string }): Promise<void> => {
        await api.post(`/auth/reset-password?token=${encodeURIComponent(token)}`, payload);
    }

}
