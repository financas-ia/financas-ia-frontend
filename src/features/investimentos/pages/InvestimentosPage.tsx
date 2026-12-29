import { NavLink, Outlet } from "react-router-dom";

// Só entram as telas já entregues; a primeira é a aba padrão (ver `AppRoutes`).
const TABS = [
    { to: "carteira", label: "Carteira" },
    { to: "analise", label: "Análise" },
    { to: "simulador", label: "Simulador" },
    { to: "explorar", label: "Explorar" },
    { to: "perfil", label: "Perfil" },
];

/** Moldura do módulo: título, abas e a seção escolhida. */
export default function InvestimentosPage() {
    return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
            <h1 className="text-2xl font-medium text-(--color-dark)">Investimentos</h1>

            <nav aria-label="Seções de investimentos" className="flex flex-wrap gap-x-0 border-b sm:gap-x-1 border-(--color-border)">
                {TABS.map(({ to, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `inline-flex min-h-11 items-center md:min-h-0 shrink-0 border-b-2 px-1.5 py-2 sm:px-4 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-primary) ${
                                isActive
                                    ? "border-(--color-primary) text-(--color-dark)"
                                    : "border-transparent text-(--color-muted) hover:text-(--color-dark)"
                            }`
                        }
                    >
                        {label}
                    </NavLink>
                ))}
            </nav>

            <Outlet />
        </div>
    );
}
