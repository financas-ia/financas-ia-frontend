import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import BottomNav from "@/components/layout/BottomNav";
import Sidebar from "@/components/layout/Sidebar";
import AssistantProvider from "@/features/chatbot/context/AssistantProvider";
import TwoFactorInvite from "@/features/perfil/components/TwoFactorInvite";
import { useAuth } from "@/hooks/useAuth";

const MOBILE_BREAKPOINT_PX = 768;

function isMobileViewport(): boolean {
    return typeof window !== "undefined" && window.innerWidth < MOBILE_BREAKPOINT_PX;
}

export default function AppLayout() {
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = useState(isMobileViewport);

    // Só o estado inicial seguia o breakpoint; sem este listener, girar um
    // tablet ou redimensionar a janela depois do carregamento deixava a
    // sidebar expandida espremendo o conteúdo em telas pequenas.
    useEffect(() => {
        const mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX - 1}px)`);
        const handleChange = (event: MediaQueryListEvent) => setCollapsed(event.matches);
        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, []);

    return (
        <AssistantProvider>
            <div className="flex min-h-screen bg-(--color-background) px-[env(safe-area-inset-left)]">
                <Sidebar
                    user={user}
                    collapsed={collapsed}
                    onToggleCollapsed={() => setCollapsed((prev) => !prev)}
                    onLogout={logout}
                />
                <div className="flex flex-col flex-1 min-w-0">
                    <main className="flex-1 p-4 pb-[calc(1rem+var(--bottom-nav))] md:p-6">
                        <Outlet />
                    </main>
                </div>
                <BottomNav user={user} onLogout={logout} />
                {user && <TwoFactorInvite userId={user.id} />}
            </div>
        </AssistantProvider>
    );
}
