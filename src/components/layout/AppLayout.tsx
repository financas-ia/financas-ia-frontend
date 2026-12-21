import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { useAuth } from "@/hooks/useAuth";

const MOBILE_BREAKPOINT_PX = 768;

function isMobileViewport(): boolean {
    return typeof window !== "undefined" && window.innerWidth < MOBILE_BREAKPOINT_PX;
}

export default function AppLayout() {
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = useState(isMobileViewport);

    return (
        <div className="flex min-h-screen bg-(--color-background)">
            <Sidebar
                user={user}
                collapsed={collapsed}
                onToggleCollapsed={() => setCollapsed((prev) => !prev)}
                onLogout={logout}
            />
            <div className="flex flex-col flex-1 min-w-0">
                <Header user={user} onLogout={logout} />
                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
