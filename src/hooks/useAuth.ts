import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    clearSession,
    getCurrentUser,
    isAuthenticated as checkIsAuthenticated,
    type AuthUser,
} from "@/lib/auth";

interface UseAuthResult {
    user: AuthUser | null;
    isAuthenticated: boolean;
    logout: () => void;
}

/** Expõe o usuário autenticado atual (lido da sessão local) e o logout. */
export function useAuth(): UseAuthResult {
    const navigate = useNavigate();
    const user = useMemo(() => getCurrentUser(), []);

    const logout = () => {
        clearSession();
        navigate("/login", { replace: true });
    };

    return {
        user,
        isAuthenticated: checkIsAuthenticated(),
        logout,
    };
}
