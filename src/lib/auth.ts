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

export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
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

/** Persiste a sessão após um login bem-sucedido. */
export function saveSession(token: string, user: StoredUser): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Invalida a sessão local (token + usuário). */
export function clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}
