import { NavLink } from "react-router-dom";
import { ChevronLeft, LogOut, Moon, Settings, Sun } from "lucide-react";
import { NAV_ITEMS, type NavItem } from "@/components/layout/navItems";
import Avatar from "@/components/ui/Avatar";
import Tooltip from "@/components/ui/Tooltip";
import { useTheme } from "@/hooks/useTheme";
import type { AuthUser } from "@/lib/auth";

interface SidebarProps {
    user: AuthUser | null;
    collapsed: boolean;
    onToggleCollapsed: () => void;
    onLogout: () => void;
}

export default function Sidebar({ user, collapsed, onToggleCollapsed, onLogout }: SidebarProps) {
    const { theme, toggleTheme } = useTheme();
    const isAdmin = user?.role === "ADMIN";
    const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
    const regularItems = visibleItems.filter((item) => !item.adminOnly);
    const adminItems = visibleItems.filter((item) => item.adminOnly);

    const renderNavItem = ({ to, label, icon: Icon }: NavItem) => {
        const link = (
            <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                    `relative flex items-center gap-3 rounded-(--radius-lg) px-3 py-3 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-on-dark-surface) ${
                        collapsed ? "justify-center" : ""
                    } ${
                        isActive
                            ? "bg-(--color-primary) text-(--color-on-dark-surface)"
                            : "text-(--color-on-dark-surface)/85 hover:bg-(--color-light)/15"
                    }`
                }
            >
                {({ isActive }) => (
                    <>
                        {isActive && (
                            <span
                                aria-hidden="true"
                                className="absolute left-0 top-0 h-full w-1 rounded-(--radius-full) bg-(--color-on-dark-surface)"
                            />
                        )}
                        <Icon size={18} className="shrink-0" />
                        {!collapsed && <span className="truncate text-sm">{label}</span>}
                    </>
                )}
            </NavLink>
        );

        if (collapsed) {
            return (
                <Tooltip key={to} label={label}>
                    {link}
                </Tooltip>
            );
        }

        return link;
    };

    return (
        <aside
            className={`flex flex-col shrink-0 h-screen sticky top-0 rounded-r-(--radius-lg) bg-(--color-secondary) text-(--color-on-dark-surface) border-r border-white/10 transition-[width] duration-200 ease-in-out ${
                collapsed ? "w-[72px]" : "w-[213px]"
            }`}
        >
            <div
                className={`flex items-center h-16 shrink-0 ${
                    collapsed ? "justify-center px-3" : "justify-start pl-5 pr-3"
                }`}
            >
                {collapsed ? (
                    <img src="/icon.svg" alt="PredictIA" className="w-9 h-9" />
                ) : (
                    <img src="/logoWhite.svg" alt="PredictIA" className="h-8 w-auto" />
                )}
            </div>

            <nav className="flex-1 flex flex-col gap-1 px-2 mt-2" aria-label="Navegação principal">
                {regularItems.map(renderNavItem)}

                {adminItems.length > 0 && (
                    <div className="border-t border-white/10 pt-2 mt-1 flex flex-col gap-1">
                        {adminItems.map(renderNavItem)}
                    </div>
                )}
            </nav>

            <div className="px-2 pb-4 mt-2">
                <div className="mb-2">{renderNavItem({ to: "/configuracoes", label: "Configurações", icon: Settings })}</div>

                {user && (
                    <NavLink
                        to="/perfil"
                        className={`flex items-center gap-2 px-2 py-3 mb-2 border-t border-white/10 rounded-(--radius-lg) hover:bg-(--color-light)/15 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-on-dark-surface) ${
                            collapsed ? "justify-center px-0" : ""
                        }`}
                    >
                        <Avatar name={user.name} size="sm" />
                        {!collapsed && (
                            <div className="min-w-0">
                                <p className="text-sm font-medium truncate">{user.name}</p>
                                <p className="text-xs text-(--color-light) truncate">{user.email}</p>
                            </div>
                        )}
                    </NavLink>
                )}

                {collapsed ? (
                    <Tooltip label={collapsed ? "Expandir menu" : "Colapsar menu"}>
                        <button
                            type="button"
                            onClick={onToggleCollapsed}
                            aria-label={collapsed ? "Expandir menu" : "Colapsar menu"}
                            className="flex items-center justify-center gap-2 w-full rounded-(--radius-lg) px-3 py-2 text-(--color-light) bg-(--color-light)/10 hover:bg-(--color-light)/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-on-dark-surface) transition-colors duration-200"
                        >
                            <ChevronLeft
                                size={18}
                                className={`transition-transform duration-200 ${collapsed ? "rotate-180" : ""}`}
                            />
                        </button>
                    </Tooltip>
                ) : (
                    <button
                        type="button"
                        onClick={onToggleCollapsed}
                        aria-label={collapsed ? "Expandir menu" : "Colapsar menu"}
                        className="flex items-center gap-2 w-full rounded-(--radius-lg) px-3 py-2 text-(--color-light) bg-(--color-light)/10 hover:bg-(--color-light)/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-on-dark-surface) transition-colors duration-200"
                    >
                        <ChevronLeft
                            size={18}
                            className={`transition-transform duration-200 ${collapsed ? "rotate-180" : ""}`}
                        />
                        <span className="text-sm">Colapsar</span>
                    </button>
                )}

                {collapsed ? (
                    <Tooltip label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
                            aria-pressed={theme === "dark"}
                            className="flex items-center justify-center gap-2 w-full rounded-(--radius-lg) px-3 py-2 mt-1 text-(--color-light) hover:bg-(--color-light)/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-on-dark-surface) transition-colors duration-200"
                        >
                            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                    </Tooltip>
                ) : (
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
                        aria-pressed={theme === "dark"}
                        className="flex items-center gap-2 w-full rounded-(--radius-lg) px-3 py-2 mt-1 text-(--color-light) hover:bg-(--color-light)/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-on-dark-surface) transition-colors duration-200"
                    >
                        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                        <span className="text-sm">{theme === "dark" ? "Tema claro" : "Tema escuro"}</span>
                    </button>
                )}

                {collapsed ? (
                    <Tooltip label="Logout">
                        <button
                            type="button"
                            onClick={onLogout}
                            aria-label="Logout"
                            className="flex items-center justify-center gap-3 w-full rounded-(--radius-lg) px-3 py-2 mt-2 text-(--color-on-dark-surface)/85 hover:bg-(--color-light)/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-on-dark-surface) transition-colors duration-200"
                        >
                            <LogOut size={18} className="shrink-0" />
                        </button>
                    </Tooltip>
                ) : (
                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex items-center gap-3 w-full rounded-(--radius-lg) px-3 py-2 mt-2 text-(--color-on-dark-surface)/85 hover:bg-(--color-light)/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-on-dark-surface) transition-colors duration-200"
                    >
                        <LogOut size={18} className="shrink-0" />
                        <span className="text-sm">Logout</span>
                    </button>
                )}
            </div>
        </aside>
    );
}
