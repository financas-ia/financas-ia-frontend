import { Navigate, useLocation } from "react-router-dom";
import CheckEmail from "@/features/auth/components/CheckEmail";

export default function CheckEmailPage() {
    const location = useLocation();
    const email = (location.state as { email?: string } | null)?.email;

    // Acesso direto, sem vir do cadastro: não há e-mail para mostrar.
    if (!email) return <Navigate to="/login" replace />;

    return <CheckEmail email={email} />;
}
