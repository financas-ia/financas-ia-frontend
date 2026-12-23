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
        // Revoga a sessão no servidor (melhor esforço — não bloqueia o
        // logout local se a chamada falhar, ex. sem rede).
        const refreshToken = getRefreshToken();
        if (refreshToken) {
            void authService.logout(refreshToken).catch(() => {});
        }

        clearSession();
        navigate("/login", { replace: true });
    };

    return {
        user,
        isAuthenticated: checkIsAuthenticated(),
        logout,
    };
}
