import axios, { type InternalAxiosRequestConfig } from 'axios';
import { getToken, getRefreshToken, saveTokens, clearSession } from '@/lib/auth';

// 30s: o servidor gratuito (Render) hiberna sem uso e demora a acordar na
// primeira requisição, e o chat pode levar até ~20s para responder.
const REQUEST_TIMEOUT_MS = 30000;

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: REQUEST_TIMEOUT_MS,
    headers: {
        'Content-Type': 'application/json'
    },
});

// Anexa o token de sessão (quando existir) em toda requisição autenticada,
// evitando repetir esse cabeçalho manualmente em cada service.
api.interceptors.request.use((config) => {
    const token = getToken();
    // Um Authorization definido pela chamada (token de pré-autenticação do 2FA) tem prioridade.
    if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

interface RetryableConfig extends InternalAxiosRequestConfig {
    _retried?: boolean;
}

/** Endpoints de autenticação não devem disparar uma tentativa de renovação (evita loop). */
function isAuthEndpoint(url?: string): boolean {
    return !!url && (url.includes('/auth/login') || url.includes('/auth/verify-2fa') || url.includes('/auth/refresh-token'));
}

// Só uma renovação por vez: requisições que chegam 401 enquanto uma renovação
// já está em andamento reaproveitam a mesma promessa, em vez de disparar
// uma renovação cada uma (o refresh token é rotacionado a cada uso).
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;

    try {
        const response = await axios.post<{ acessToken: string; refreshToken: string }>(
            `${import.meta.env.VITE_API_URL}/auth/refresh-token`,
            { refreshToken }
        );
        const { acessToken, refreshToken: newRefreshToken } = response.data;
        saveTokens(acessToken, newRefreshToken);
        return acessToken;
    } catch {
        return null;
    }
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config as RetryableConfig | undefined;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retried &&
            !isAuthEndpoint(originalRequest.url)
        ) {
            originalRequest._retried = true;

            if (!refreshPromise) {
                refreshPromise = refreshAccessToken().finally(() => {
                    refreshPromise = null;
                });
            }
            const newToken = await refreshPromise;

            if (newToken) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return api(originalRequest);
            }

            // Refresh token expirado/inválido: não há como renovar a sessão sem um novo login.
            clearSession();
            window.location.href = '/login';
        }

        return Promise.reject(error);
    }
);
