import { useCallback, useSyncExternalStore } from "react";
import { applyTheme, getCurrentTheme, type Theme } from "@/lib/theme";

// Um só estado para todos os controles de tema (menu e Configurações).
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function setTheme(theme: Theme) {
    applyTheme(theme);
    listeners.forEach((listener) => listener());
}

/** Tema atual do app + ações para mudá-lo, já refletindo o que o script de bootstrap do `index.html` aplicou. */
export function useTheme() {
    const theme = useSyncExternalStore(subscribe, getCurrentTheme);
    const toggleTheme = useCallback(() => setTheme(getCurrentTheme() === "dark" ? "light" : "dark"), []);

    return { theme, setTheme, toggleTheme };
}
