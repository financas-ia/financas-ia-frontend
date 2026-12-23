/**
 * Utilitário de sessão autenticada.
 *
 * O papel (role) do usuário é obtido decodificando o payload do próprio JWT
 * salvo no login: o backend inclui a claim `role` (string única, "ADMIN" ou
 * "USER", sem prefixo ROLE_) desde a issue #117. A claim é só para a
 * interface decidir o que exibir — nunca é usada pelo servidor para
 * autorização.
 */

const TOKEN_KEY = "@PredictIA:token";
const REFRESH_TOKEN_KEY = "@PredictIA:refreshToken";
const USER_KEY = "@PredictIA:user";

export interface StoredUser {
    id: string;
    name: string;
    email: string;
}

export interface AuthUser extends StoredUser {
    role: string | null;
}

interface DecodedTokenPayload {
    sub?: string;
    uid?: string;
    role?: string;
    [key: string]: unknown;
}

/** Decodifica o payload de um JWT (sem validar assinatura). */
function decodeToken(token: string): DecodedTokenPayload | null {
    try {
        const payload = token.split(".")[1];
        if (!payload) return null;

        const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
        const json = atob(normalized);
        return JSON.parse(json) as DecodedTokenPayload;
    } catch {
        return null;
    }
}

/** Extrai o id do usuário (claim `uid`) de um token de acesso recém-emitido. */
export function getUserIdFromToken(token: string): string | null {
    const payload = decodeToken(token);
    return typeof payload?.uid === "string" ? payload.uid : null;
}

export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getStoredUser(): StoredUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;

    try {
        return JSON.parse(raw) as StoredUser;
    } catch {
        return null;
    }
}

/** Extrai o papel (role) do usuário a partir da claim `role` do token salvo. */
export function getUserRole(): string | null {
    const token = getToken();
    if (!token) return null;

    const payload = decodeToken(token);
    if (!payload || typeof payload.role !== "string") return null;

    return payload.role.toUpperCase();
}

export function isAdmin(): boolean {
    return getUserRole() === "ADMIN";
}

export function isAuthenticated(): boolean {
    return !!getToken();
}

export function getCurrentUser(): AuthUser | null {
    const stored = getStoredUser();
    if (!stored) return null;

    return { ...stored, role: getUserRole() };
}

/**
 * Persiste só os tokens, sem alterar o usuário salvo — usado ao renovar o
 * token de acesso (interceptor de 401 em `services/api.ts`) e também logo
 * após o login, antes de `GET /users/{uid}` poder ser chamado com o token
 * novo.
 */
export function saveTokens(token: string, refreshToken: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

/** Persiste a sessão completa após um login/cadastro bem-sucedido. */
export function saveSession(token: string, refreshToken: string, user: StoredUser): void {
    saveTokens(token, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

type UserChangeListener = () => void;
const userChangeListeners = new Set<UserChangeListener>();

/**
 * Permite que componentes fora da árvore de quem editou o perfil (ex. o
 * rodapé da sidebar) reajam quando o usuário salvo muda — sem isso, só
 * recarregar a página pegaria o nome/e-mail atualizados.
 */
export function subscribeToUserChanges(listener: UserChangeListener): () => void {
    userChangeListeners.add(listener);
    return () => userChangeListeners.delete(listener);
}

/** Atualiza só os dados do usuário salvo (ex. após editar o perfil), sem mexer nos tokens. */
export function updateStoredUser(user: StoredUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    userChangeListeners.forEach((listener) => listener());
}

/** Invalida a sessão local (tokens + usuário). */
export function clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}
