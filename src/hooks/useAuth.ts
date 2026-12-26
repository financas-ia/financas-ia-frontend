import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    clearSession,
    getCurrentUser,
    getRefreshToken,
    isAuthenticated as checkIsAuthenticated,
    subscribeToUserChanges,
    type AuthUser,
} from "@/lib/auth";
import { authService } from "@/services/auth.service";

const REVOKE_TIMEOUT_MS = 5000;

/**
 * Revoga a sessão no servidor antes de apagá-la aqui: o token é anexado (e, se
 * preciso, renovado) enquanto a sessão ainda existe. Sem rede ou com o servidor
 * lento, o logout local acontece assim mesmo.
 */
async function revokeSession(): Promise<void> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return;
    await Promise.race([
        authService.logout(refreshToken).catch(() => {}),
        new Promise<void>((resolve) => setTimeout(resolve, REVOKE_TIMEOUT_MS)),
    ]);
}

interface UseAuthResult {
    user: AuthUser | null;
    isAuthenticated: boolean;
    logout: () => void;
}

/** Expõe o usuário autenticado atual (lido da sessão local) e o logout. */
export function useAuth(): UseAuthResult {
    const navigate = useNavigate();
    const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());

    useEffect(() => subscribeToUserChanges(() => setUser(getCurrentUser())), []);

    const logout = () => {
        void (async () => {
            await revokeSession();
            clearSession();
            navigate("/login", { replace: true });
        })();
    };

    return {
        user,
        isAuthenticated: checkIsAuthenticated(),
        logout,
    };
}
