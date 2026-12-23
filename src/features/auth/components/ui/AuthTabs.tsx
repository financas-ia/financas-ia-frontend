import { NavLink, useLocation } from "react-router-dom";
import { LogIn, UserPlus } from "lucide-react";

export default function AuthTabs() {
    const location = useLocation();
    const isCadastro = location.pathname === "/cadastro";

    return (
        <nav aria-label="Acesso à conta" className="relative grid grid-cols-2 rounded-(--radius-md) bg-(--color-surface-sunken) p-1">
            <span
                aria-hidden
                className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[8px] bg-(--color-surface) shadow-(--shadow-segment) transition-transform duration-300 ease-[var(--ease-out-expo)] ${
                    isCadastro ? "translate-x-full" : "translate-x-0"
                }`}
            />
            <NavLink
                to="/login"
                className={({ isActive }) =>
                    `relative z-10 flex h-10 items-center justify-center gap-2 rounded-[8px] text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-primary) ${
                        isActive ? "text-(--color-dark)" : "text-(--color-dark)/70 hover:text-(--color-dark)"
                    }`
                }
            >
                <LogIn size={16} aria-hidden />
                Entrar
            </NavLink>
            <NavLink
                to="/cadastro"
                className={({ isActive }) =>
                    `relative z-10 flex h-10 items-center justify-center gap-2 rounded-[8px] text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-primary) ${
                        isActive ? "text-(--color-dark)" : "text-(--color-dark)/70 hover:text-(--color-dark)"
                    }`
                }
            >
                <UserPlus size={16} aria-hidden />
                Criar conta
            </NavLink>
        </nav>
    );
}
