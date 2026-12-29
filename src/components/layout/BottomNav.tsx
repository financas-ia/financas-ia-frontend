import { useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LogOut, Menu, Moon, Settings, Sun, X } from "lucide-react";
import { ASSISTANT_PATH, BOTTOM_NAV_PATHS, NAV_ITEMS, type NavItem } from "@/components/layout/navItems";
import Avatar from "@/components/ui/Avatar";
import { useAssistant } from "@/features/chatbot/context/assistantContext";
import { useTheme } from "@/hooks/useTheme";
import type { AuthUser } from "@/lib/auth";

interface BottomNavProps {
    user: AuthUser | null;
    onLogout: () => void;
}

// O tamanho acompanha a largura para os cinco nomes caberem também em telas de 320 px.
const SLOT =
    "flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-[length:min(0.6875rem,2.7vw)] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-on-dark-surface)";
const ACTIVE = "text-(--color-on-dark-surface) font-semibold bg-(--color-primary-glow)/25";
const IDLE = "text-(--color-on-dark-surface)/75";
const ROW =
    "flex min-h-12 w-full items-center gap-3 rounded-(--radius-md) px-3 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-primary)";

/** Navegação do celular: quatro destinos e "Mais", com o restante num painel. */
export default function BottomNav({ user, onLogout }: BottomNavProps) {
    const { theme, toggleTheme } = useTheme();
    const { pathname } = useLocation();
    const assistant = useAssistant();
    const sheetRef = useRef<HTMLDialogElement>(null);

    const items = NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === "ADMIN");
    const main = BOTTOM_NAV_PATHS.map((path) => items.find((item) => item.to === path)!);
    const more: NavItem[] = [
        ...items.filter((item) => !BOTTOM_NAV_PATHS.includes(item.to)),
        { to: "/configuracoes", label: "Configurações", icon: Settings },
    ];
    const isMoreActive = [...more, { to: "/perfil" }].some(({ to }) => pathname.startsWith(to));
    const close = () => sheetRef.current?.close();

    return (
        <>
            <nav
                aria-label="Navegação principal"
                className="bottom-nav fixed inset-x-2 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 grid grid-cols-5 overflow-hidden rounded-(--radius-lg) border border-white/10 dark:border-(--color-border-strong) bg-(--color-secondary) shadow-(--shadow-lg) md:hidden"
            >
                {main.map(({ to, label, icon: Icon }) => {
                    const content = (
                        <>
                            <Icon size={20} aria-hidden="true" />
                            <span className="max-w-full truncate">{label}</span>
                        </>
                    );
                    return to === ASSISTANT_PATH ? (
                        <button key={to} type="button" aria-haspopup="dialog" onClick={() => assistant.open()} className={`${SLOT} ${IDLE}`}>
                            {content}
                        </button>
                    ) : (
                        <NavLink key={to} to={to} className={({ isActive }) => `${SLOT} ${isActive ? ACTIVE : IDLE}`}>
                            {content}
                        </NavLink>
                    );
                })}
                <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => sheetRef.current?.showModal()}
                    className={`${SLOT} ${isMoreActive ? ACTIVE : IDLE}`}
                >
                    <Menu size={20} aria-hidden="true" />
                    <span>Mais</span>
                </button>
            </nav>

            <dialog
                ref={sheetRef}
                aria-label="Mais opções"
                // O toque fora do conteúdo chega no próprio `dialog`.
                onClick={(event) => event.target === event.currentTarget && close()}
                className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto overflow-x-hidden border-0 rounded-t-(--radius-lg) bg-(--color-surface) p-0 text-(--color-dark) backdrop:bg-(--color-overlay) md:hidden"
            >
                <div className="flex flex-col gap-1 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                    <div className="flex items-center justify-between gap-3 pl-3">
                        <h2 className="text-lg font-medium">Mais</h2>
                        <button type="button" onClick={close} aria-label="Fechar" className="flex h-11 w-11 items-center justify-center">
                            <X size={20} aria-hidden="true" />
                        </button>
                    </div>

                    {user && (
                        <NavLink to="/perfil" onClick={close} className={`${ROW} py-2`}>
                            <Avatar name={user.name} size="sm" />
                            <span className="min-w-0">
                                <span className="block truncate font-medium">{user.name}</span>
                                <span className="block truncate text-xs text-(--color-muted)">Ver perfil</span>
                            </span>
                        </NavLink>
                    )}

                    <nav aria-label="Outras telas" className="flex flex-col gap-1">
                        {more.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={close}
                                className={({ isActive }) =>
                                    `${ROW} ${isActive ? "bg-(--color-primary)/15 font-medium text-(--color-primary-text)" : ""}`
                                }
                            >
                                <Icon size={18} aria-hidden="true" />
                                {label}
                            </NavLink>
                        ))}
                    </nav>

                    <button type="button" onClick={toggleTheme} className={ROW}>
                        {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
                        {theme === "dark" ? "Tema claro" : "Tema escuro"}
                    </button>

                    <button type="button" onClick={onLogout} className={`${ROW} mt-2 border-t border-(--color-border) text-(--color-danger-text)`}>
                        <LogOut size={18} aria-hidden="true" />
                        Sair
                    </button>
                </div>
            </dialog>
        </>
    );
}
