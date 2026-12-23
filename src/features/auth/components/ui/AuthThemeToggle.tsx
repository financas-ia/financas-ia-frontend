import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

export default function AuthThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
            aria-pressed={theme === "dark"}
            className="size-10 inline-flex items-center justify-center rounded-(--radius-full) text-(--color-muted) transition-colors hover:bg-(--color-surface-sunken) hover:text-(--color-dark) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
            {theme === "dark" ? (
                <Sun key="dark" size={18} className="animate-[icon-swap_300ms_var(--ease-out-expo)]" />
            ) : (
                <Moon key="light" size={18} className="animate-[icon-swap_300ms_var(--ease-out-expo)]" />
            )}
        </button>
    );
}
