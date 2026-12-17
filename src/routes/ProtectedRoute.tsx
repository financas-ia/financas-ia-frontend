import { Navigate, Outlet } from "react-router-dom";
import { isAuthenticated } from "@/lib/auth";

/** Bloqueia o acesso às rotas autenticadas, redirecionando para o login. */
export default function ProtectedRoute() {
    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
