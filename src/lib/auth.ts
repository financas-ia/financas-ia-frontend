/**
 * Utilitário de sessão autenticada.
 *
 * O backend hoje (ADR-009) não expõe um endpoint de "me"/perfil, então o
 * papel (role) do usuário é obtido decodificando o payload do próprio JWT
 * salvo no login. Essa é uma suposição deliberada: assume-se que o token
 * emitido por `/auth/login` carrega uma claim de papel em um dos formatos
 * comuns (`role`, `roles`, `authorities` ou `scope`). Caso o backend não
 * inclua nenhuma dessas claims, `getUserRole` retorna `null` e qualquer
 * recurso restrito a ADMIN simplesmente permanece oculto.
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
    roles?: string[];
    authorities?: Array<string | { authority: string }>;
    scope?: string;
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

/** Extrai o papel (role) do usuário a partir das claims do token salvo. */
export function getUserRole(): string | null {
    const token = getToken();
    if (!token) return null;

    const payload = decodeToken(token);
    if (!payload) return null;

    if (typeof payload.role === "string") return payload.role.toUpperCase();

    if (Array.isArray(payload.roles) && payload.roles.length > 0) {
        return String(payload.roles[0]).toUpperCase();
    }

    if (Array.isArray(payload.authorities) && payload.authorities.length > 0) {
        const first = payload.authorities[0];
        const authority = typeof first === "string" ? first : first.authority;
        return authority ? authority.replace(/^ROLE_/, "").toUpperCase() : null;
    }

    if (typeof payload.scope === "string") {
        return payload.scope.split(" ")[0]?.toUpperCase() ?? null;
    }

    return null;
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
