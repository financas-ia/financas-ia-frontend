import { NavLink, Outlet } from "react-router-dom";

const TABS = [
    { to: "seguranca", label: "Segurança" },
    { to: "categorias", label: "Categorias" },
    { to: "regras", label: "Regras" },
    { to: "aparencia", label: "Aparência" },
    { to: "privacidade", label: "Privacidade" },
];

/** Moldura do módulo: título, abas e a seção escolhida. */
export default function ConfiguracoesPage() {
    return (
        <div className="flex flex-col gap-6 md:p-8 max-w-2xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Configurações</h1>

            <nav aria-label="Seções das configurações" className="flex flex-wrap gap-1 border-b border-(--color-border)">
                {TABS.map(({ to, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `inline-flex min-h-11 items-center md:min-h-0 shrink-0 border-b-2 px-2 py-2 sm:px-4 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-primary) ${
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
