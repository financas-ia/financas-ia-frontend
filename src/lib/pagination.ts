/**
 * Páginas a mostrar: a primeira, a última e as vizinhas da atual. `null` marca
 * um salto. Um salto de uma página só mostra o próprio número.
 */
export function pageItems(current: number, total: number): (number | null)[] {
    const pages = [1, current - 1, current, current + 1, total]
        .filter((page) => page >= 1 && page <= total);
    const unique = [...new Set(pages)].sort((a, b) => a - b);

    return unique.flatMap((page, index) => {
        const gap = page - (unique[index - 1] ?? 0);
        if (gap === 2) return [page - 1, page];
        return gap > 2 ? [null, page] : [page];
    });
}
