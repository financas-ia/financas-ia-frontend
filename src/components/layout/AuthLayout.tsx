import { Link, Outlet, useLocation } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import AuthTabs from "@/features/auth/components/ui/AuthTabs";
import AuthHero from "@/features/auth/components/ui/AuthHero";
import AuthThemeToggle from "@/features/auth/components/ui/AuthThemeToggle";

export default function AuthLayout() {
    const location = useLocation();
    const hideTabs = ["/recuperar-senha", "/verify-email", "/confirme-email"].includes(location.pathname);

    return (
        <div className="min-h-dvh w-full bg-(--color-surface) lg:grid lg:grid-cols-2 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-3 lg:p-3">
            <main className="relative flex min-h-dvh flex-col px-5 py-5 sm:px-10 lg:min-h-0 lg:px-12 lg:py-6 xl:px-16">
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 hidden h-[360px] dark:block bg-[radial-gradient(60%_60%_at_50%_0%,var(--color-primary-soft),transparent_70%)]"
                />

                <header className="relative flex items-center justify-between">
                    <Link to="/login" aria-label="PredictIA — início" className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-(--color-secondary) sm:h-8 sm:w-8">
                            <img src="/icon.svg" alt="" className="h-5 w-5 sm:h-6 sm:w-6" />
                        </span>
                        <span className="text-lg font-semibold text-(--color-dark) sm:text-xl">PredictIA</span>
                    </Link>
                    <AuthThemeToggle />
                </header>

                <div className="relative flex flex-1 justify-center pt-10 sm:pt-16 lg:pt-[min(12vh,120px)] pb-10">
                    <div className="w-full max-w-[400px]">
                        <div style={{ animationDelay: "0ms" }} className="animate-[auth-rise_500ms_var(--ease-out-expo)_both]">
                            {hideTabs ? (
                                <Link
                                    to="/login"
                                    className="text-sm font-medium text-(--color-primary) hover:text-(--color-primary-hover) hover:underline underline-offset-4"
                                >
                                    Voltar para o login
                                </Link>
                            ) : (
                                <AuthTabs />
                            )}
                        </div>
                        <div style={{ animationDelay: "60ms" }} className="animate-[auth-rise_500ms_var(--ease-out-expo)_both]">
                            <Outlet />
                        </div>
                    </div>
                </div>

                <footer className="relative mt-auto flex items-center justify-between text-xs text-(--color-muted)">
                    <span>© 2026 PredictIA</span>
                    <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck size={14} aria-hidden />
                        Conexão segura
                    </span>
                </footer>
            </main>

            <AuthHero />
        </div>
    );
}
