import { NavLink, Outlet } from "react-router-dom";

const TABS = [
    { to: "/relatorio", label: "Por mês", end: true },
    { to: "/relatorio/fechamentos", label: "Fechamentos", end: false },
];

export default function RelatorioLayout() {
    return (
        <div className="flex flex-col gap-4 md:p-8 max-w-4xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Relatório mensal</h1>
            <nav aria-label="Seções do relatório" className="flex flex-wrap gap-1 border-b border-(--color-border)">
                {TABS.map(({ to, label, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            `inline-flex min-h-11 items-center md:min-h-0 border-b-2 px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-primary) ${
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
