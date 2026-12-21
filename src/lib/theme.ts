export type Theme = "light" | "dark";

const STORAGE_KEY = "predictia-theme";

/** Lê o tema persistido (escolha explícita do usuário), se houver. */
export function getStoredTheme(): Theme | null {
    try {
        const value = localStorage.getItem(STORAGE_KEY);
        return value === "dark" || value === "light" ? value : null;
    } catch {
        return null;
    }
}

/** Tema atual aplicado no documento (já bootstrapado por um script inline em `index.html`). */
export function getCurrentTheme(): Theme {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/** Persiste a escolha explícita do usuário e aplica no documento. */
export function applyTheme(theme: Theme): void {
    document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        /* localStorage indisponível — tema aplicado só na sessão atual. */
    }
}
