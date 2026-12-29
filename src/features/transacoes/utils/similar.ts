import type { CautionReason, SimilarTransactions, Transaction } from "@/features/transacoes/types/transaction";

export const CAUTION_TEXT: Record<CautionReason, string> = {
    VAGUE: "A descrição é genérica e pode reunir gastos diferentes.",
    TRANSFER: "Transferências com a mesma descrição podem ter motivos diferentes.",
    MARKETPLACE: "Compras por intermediadores podem ser de tipos diferentes.",
    CONFLICT: "Você já usou categorias diferentes para esta descrição.",
};

/** Só vale perguntar quando um lançamento importado mudou para uma categoria que não seja "Outros". */
export function shouldOfferSimilar(previous: Transaction | null, saved: Transaction): boolean {
    return (
        previous !== null &&
        saved.source === "PLUGGY" &&
        saved.categoryId !== previous.categoryId &&
        saved.categoryName !== "Outros"
    );
}

/** Tira da lista o lançamento recém-corrigido; `null` quando não sobra nada a aplicar. */
export function withoutTransaction(similar: SimilarTransactions, id: string): SimilarTransactions | null {
    const items = similar.items.filter((item) => item.id !== id);
    if (items.length === 0) return null;
    return { ...similar, items, total: similar.total - (similar.items.length - items.length) };
}

export function resultMessage(applied: number, skipped: number): string {
    const done =
        applied === 0 ? "Nenhum lançamento foi alterado." : applied === 1 ? "1 lançamento atualizado." : `${applied} lançamentos atualizados.`;
    if (skipped === 0) return done;
    return `${done} ${skipped === 1 ? "1 foi ignorado" : `${skipped} foram ignorados`} porque já tinha${skipped === 1 ? "" : "m"} mudado.`;
}
