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
    (config as RetryableConfig)._sessionRefreshToken = getRefreshToken();
    return config;
});

interface RetryableConfig extends InternalAxiosRequestConfig {
    _retried?: boolean;
    /** Refresh token da sessão no momento do envio. */
    _sessionRefreshToken?: string | null;
}

/** Endpoints de autenticação não devem disparar uma tentativa de renovação (evita loop). */
function isAuthEndpoint(url?: string): boolean {
    return !!url && (url.includes('/auth/login') || url.includes('/auth/verify-2fa') || url.includes('/auth/refresh-token'));
}

// Só uma renovação por vez: requisições que chegam 401 enquanto uma renovação
// já está em andamento reaproveitam a mesma promessa, em vez de disparar
// uma renovação cada uma (o refresh token é rotacionado a cada uso).
let refreshPromise: Promise<string | null> | null = null;

/** Entre abas, só uma renova por vez (onde o navegador oferece Web Locks). */
function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
    const locks = globalThis.navigator?.locks;
    return locks ? (locks.request('predictia-refresh', task) as Promise<T>) : task();
}

/** O servidor recusou o refresh token: só um novo login resolve. */
function isSessionRejected(error: unknown): boolean {
    return axios.isAxiosError(error) && [400, 401, 403].includes(error.response?.status ?? 0);
}

/**
 * Devolve o token de acesso a usar no reenvio, ou null quando a sessão acabou.
 * Falhas passageiras (rede, servidor) são propagadas, sem encerrar a sessão.
 */
function refreshAccessToken(failedToken: string | null): Promise<string | null> {
    return withRefreshLock(async () => {
        const current = getToken();
        // Outra aba (ou requisição) já renovou enquanto esta esperava.
        if (current && failedToken && current !== failedToken) return current;

        const refreshToken = getRefreshToken();
        if (!refreshToken) return null;

        try {
            const response = await axios.post<{ acessToken: string; refreshToken: string }>(
                `${import.meta.env.VITE_API_URL}/auth/refresh-token`,
                { refreshToken },
                { timeout: REQUEST_TIMEOUT_MS },
            );
            // A sessão mudou durante a chamada (ex. logout): não a recria.
            if (getRefreshToken() !== refreshToken) return getToken();

            const { acessToken, refreshToken: newRefreshToken } = response.data;
            saveTokens(acessToken, newRefreshToken);
            return acessToken;
        } catch (error) {
            if (!isSessionRejected(error)) throw error;
            return getRefreshToken() !== refreshToken ? getToken() : null;
        }
    });
}

/**
 * Corpos que levam o refresh token da sessão (logout, troca de senha) precisam
 * do token novo no reenvio; o antigo já foi rotacionado.
 */
function withCurrentRefreshToken(data: unknown, sentRefreshToken: string | null | undefined): unknown {
    if (typeof data !== 'string' || !sentRefreshToken || !data.includes(sentRefreshToken)) return data;
    return data.replace(JSON.stringify(sentRefreshToken), () => JSON.stringify(getRefreshToken()));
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
            const failedToken = String(originalRequest.headers.Authorization ?? '').replace(/^Bearer /, '') || null;

            if (!refreshPromise) {
                refreshPromise = refreshAccessToken(failedToken).finally(() => {
                    refreshPromise = null;
                });
            }
            const newToken = await refreshPromise;

            if (newToken) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                originalRequest.data = withCurrentRefreshToken(originalRequest.data, originalRequest._sessionRefreshToken);
                return api(originalRequest);
            }

            // Refresh token expirado/inválido: não há como renovar a sessão sem um novo login.
            clearSession();
            window.location.href = '/login';
        }

        return Promise.reject(error);
    }
);
