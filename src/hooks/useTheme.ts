import { useCallback, useState } from "react";
import { applyTheme, getCurrentTheme, type Theme } from "@/lib/theme";

/** Tema atual do app + ação para alternar, já refletindo o que o script de bootstrap do `index.html` aplicou. */
export function useTheme() {
    const [theme, setTheme] = useState<Theme>(() => getCurrentTheme());

    const toggleTheme = useCallback(() => {
        setTheme((previous) => {
            const next: Theme = previous === "dark" ? "light" : "dark";
            applyTheme(next);
            return next;
        });
    }, []);

    return { theme, toggleTheme };
}
