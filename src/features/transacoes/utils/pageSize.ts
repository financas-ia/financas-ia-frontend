export const PAGE_SIZES = [10, 20, 50, 100];
const KEY = "predictia-page-size";

/** Escolha guardada neste navegador; 100 é o máximo aceito pelo backend. */
export function readPageSize(): number {
    try {
        const stored = Number(localStorage.getItem(KEY));
        return PAGE_SIZES.includes(stored) ? stored : PAGE_SIZES[0];
    } catch {
        return PAGE_SIZES[0];
    }
}

export function savePageSize(size: number) {
    try {
        localStorage.setItem(KEY, String(size));
    } catch {
        // Sem armazenamento, a escolha vale só nesta visita.
    }
}
