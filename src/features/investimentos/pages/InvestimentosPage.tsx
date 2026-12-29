import { NavLink, Outlet, useMatch } from "react-router-dom";

// Só entram as telas já entregues; a primeira é a aba padrão (ver `AppRoutes`).
const TABS = [
    { to: "carteira", label: "Carteira" },
    { to: "analise", label: "Análise" },
    { to: "simulador", label: "Simulador" },
    { to: "explorar", label: "Explorar" },
    { to: "conversa", label: "Conversa" },
];

/** Moldura do módulo: título, abas e a seção escolhida. A conversa ocupa a altura da tela. */
export default function InvestimentosPage() {
    const isChat = useMatch("/investimentos/conversa") !== null;

    return (
        <div className={`mx-auto flex w-full max-w-3xl flex-col gap-3 ${isChat ? "h-[calc(100dvh-2rem-var(--bottom-nav))] min-h-[420px] md:h-[calc(100dvh-3rem)] md:min-h-[560px]" : ""}`}>
            <h1 className="text-2xl font-medium text-(--color-dark)">Investimentos</h1>

            <nav aria-label="Seções de investimentos" className="flex flex-wrap gap-1 border-b border-(--color-border)">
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

            <div className={isChat ? "min-h-0 flex-1 overflow-y-auto" : undefined}>
                <Outlet />
            </div>
        </div>
    );
}
