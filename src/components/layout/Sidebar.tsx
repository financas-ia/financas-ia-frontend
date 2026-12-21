import { NavLink } from "react-router-dom";
import { ChevronLeft, ChevronRight, LogOut, User } from "lucide-react";
import { NAV_ITEMS } from "@/components/layout/navItems";
import type { AuthUser } from "@/lib/auth";

interface SidebarProps {
    user: AuthUser | null;
    collapsed: boolean;
    onToggleCollapsed: () => void;
    onLogout: () => void;
}

export default function Sidebar({ user, collapsed, onToggleCollapsed, onLogout }: SidebarProps) {
    const isAdmin = user?.role === "ADMIN";
    const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

    return (
        <aside
            className={`flex flex-col shrink-0 h-screen sticky top-0 bg-(--color-secondary) text-(--color-background) transition-[width] duration-200 ease-in-out ${
                collapsed ? "w-[72px]" : "w-[213px]"
            }`}
        >
            <div className="flex items-center justify-center px-3 pt-6 pb-4">
                {collapsed ? (
                    <div
                        className="flex items-center justify-center w-9 h-9 rounded-(--radius-full) bg-(--color-primary) text-(--color-background) text-base font-semibold"
                        aria-label="PredictIA"
                        role="img"
                    >
                        P
                    </div>
                ) : (
                    <img src="/logoWhite.svg" alt="PredictIA" className="h-8 w-auto" />
                )}
            </div>

            {!collapsed && user && (
                <div className="flex items-center gap-2 px-4 py-3 mb-2 border-y border-white/10">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-(--color-light)/30 shrink-0">
                        <User size={18} />
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm truncate">{user.name}</p>
                        <p className="text-xs text-(--color-light) truncate">{user.email}</p>
                    </div>
                </div>
            )}

            <nav className="flex-1 flex flex-col gap-1 px-2 mt-2" aria-label="Navegação principal">
                {visibleItems.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        title={collapsed ? label : undefined}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-(--radius-md) px-3 py-2.5 text-[20px] transition-colors duration-150 ${
                                collapsed ? "justify-center" : ""
                            } ${
                                isActive
                                    ? "bg-(--color-light)/25 text-(--color-background)"
                                    : "text-(--color-background)/85 hover:bg-(--color-light)/10"
                            }`
                        }
                    >
                        <Icon size={20} className="shrink-0" />
                        {!collapsed && <span className="truncate">{label}</span>}
                    </NavLink>
                ))}
            </nav>

            <div className="px-2 pb-4 mt-2">
                <button
                    type="button"
                    onClick={onToggleCollapsed}
                    aria-label={collapsed ? "Expandir menu" : "Colapsar menu"}
                    className={`flex items-center gap-2 w-full rounded-(--radius-md) px-3 py-2 text-(--color-light) hover:bg-(--color-light)/10 transition-colors duration-150 ${
                        collapsed ? "justify-center" : ""
                    }`}
                >
                    {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    {!collapsed && <span className="text-sm">Colapsar</span>}
                </button>

                <button
                    type="button"
                    onClick={onLogout}
                    className={`flex items-center gap-3 w-full rounded-(--radius-md) px-3 py-2 mt-1 text-(--color-background)/85 hover:bg-(--color-light)/10 transition-colors duration-150 ${
                        collapsed ? "justify-center" : ""
                    }`}
                    title={collapsed ? "Logout" : undefined}
                >
                    <LogOut size={18} className="shrink-0" />
                    {!collapsed && <span className="text-sm">Logout</span>}
                </button>
            </div>
        </aside>
    );
}
