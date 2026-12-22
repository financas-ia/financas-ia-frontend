import { Navigate, Outlet } from "react-router-dom";
import { isAdmin } from "@/lib/auth";

/** Bloqueia o acesso a rotas restritas a ADMIN, redirecionando usuários comuns para o dashboard. */
export default function RequireAdmin() {
    if (!isAdmin()) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}
